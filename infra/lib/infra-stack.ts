import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as budgets from 'aws-cdk-lib/aws-budgets';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53targets from 'aws-cdk-lib/aws-route53-targets';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as path from 'path';

const BUDGET_ALERT_EMAIL = 'bhaviktanna@gmail.com';
const DOMAIN_NAME = 'bhaviktanna.dev';

// The Brickwords game is a separate project with its own stack and bucket. It
// is served from this distribution because this stack owns the apex domain.
// The bucket name is a literal on both sides: the two stacks deploy
// independently, so they agree on a name rather than a CloudFormation
// reference. Must match `bucketName` in the brickwords stack.
const GAME_BUCKET_NAME = 'bhaviktanna-brickwords-site';
const GAME_PATH = 'brickwords';

/*
  Viewer-request function for the game's behaviours only.

  CloudFront's defaultRootObject resolves "/" and nothing else, so a request for
  /brickwords/ asks S3 for a key that does not exist. S3 404s, and this
  distribution's own errorResponses below turn that into the CV's index.html —
  they are distribution-wide, not per-behaviour, so they cannot be overridden
  for this path. Rewriting the URI here stops the origin 404ing in the first
  place.

  Kept inline deliberately: infra/.gitignore excludes *.js, so a separate file
  here would not be committed. The source of truth, with unit tests, is
  infra/cloudfront/rewrite-index.js in the bhavik-puzzle-game repo — keep the
  two in step. ES5 only; the CloudFront Functions runtime has no endsWith.
*/
const REWRITE_INDEX_CODE = `
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    request.uri = lastSegment === '' ? uri + 'index.html' : uri + '/index.html';
  }
  return request;
}
`;

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const siteBucket = new s3.Bucket(this, 'SiteBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const hostedZone = route53.HostedZone.fromLookup(this, 'HostedZone', {
      domainName: DOMAIN_NAME,
    });

    const certificate = new acm.Certificate(this, 'SiteCertificate', {
      domainName: DOMAIN_NAME,
      validation: acm.CertificateValidation.fromDns(hostedZone),
    });

    const distribution = new cloudfront.Distribution(this, 'SiteDistribution', {
      defaultRootObject: 'index.html',
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      domainNames: [DOMAIN_NAME],
      certificate,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.seconds(0),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.seconds(0),
        },
      ],
    });

    // --- Brickwords, served at https://bhaviktanna.dev/brickwords ---
    //
    // Two behaviours, not one: the path pattern '/brickwords/*' does NOT match
    // '/brickwords', which would otherwise fall through to defaultBehavior and
    // serve the CV. Both are more specific than the default, so they take
    // precedence over it.
    //
    // The game's own stack writes the bucket policy granting this distribution
    // read access. withOriginAccessControl creates the OAC here but cannot
    // update an imported bucket's policy, and may warn as much — that is
    // expected, not a failure.
    // fromBucketName assumes the bucket sits in THIS stack's region when it
    // builds the origin domain name, so the brickwords stack has to deploy to
    // the same region as this one. Both default to us-east-1.
    const gameBucket = s3.Bucket.fromBucketName(this, 'BrickwordsBucket', GAME_BUCKET_NAME);

    const rewriteIndex = new cloudfront.Function(this, 'BrickwordsRewriteIndex', {
      code: cloudfront.FunctionCode.fromInline(REWRITE_INDEX_CODE),
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      comment: `Resolve /${GAME_PATH} and /${GAME_PATH}/ to /${GAME_PATH}/index.html`,
    });

    const gameOrigin = origins.S3BucketOrigin.withOriginAccessControl(gameBucket);
    const gameBehavior: cloudfront.AddBehaviorOptions = {
      viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      compress: true,
      functionAssociations: [
        {
          function: rewriteIndex,
          eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
        },
      ],
    };

    distribution.addBehavior(`/${GAME_PATH}`, gameOrigin, gameBehavior);
    distribution.addBehavior(`/${GAME_PATH}/*`, gameOrigin, gameBehavior);

    // Untouched by the above: this deploys the CV into the CV's own bucket.
    // The game lives in a separate bucket, so this deployment's pruning can
    // never reach it.
    new s3deploy.BucketDeployment(this, 'DeploySite', {
      sources: [s3deploy.Source.asset(path.join(__dirname, '..', '..', 'app', 'dist'))],
      destinationBucket: siteBucket,
      distribution,
      distributionPaths: ['/*'],
    });

    const aliasTarget = route53.RecordTarget.fromAlias(new route53targets.CloudFrontTarget(distribution));

    new route53.ARecord(this, 'SiteAliasRecordA', {
      zone: hostedZone,
      target: aliasTarget,
    });

    new route53.AaaaRecord(this, 'SiteAliasRecordAAAA', {
      zone: hostedZone,
      target: aliasTarget,
    });

    new cdk.CfnOutput(this, 'SiteUrl', {
      value: `https://${DOMAIN_NAME}`,
      description: 'Custom domain URL for the CV site',
    });

    new cdk.CfnOutput(this, 'DistributionDomainName', {
      value: distribution.distributionDomainName,
      description: 'CloudFront URL for the CV site',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: siteBucket.bucketName,
    });

    // AWS Budgets is account-wide, not scoped to this stack's resources.
    new budgets.CfnBudget(this, 'MonthlyCostBudget', {
      budget: {
        budgetType: 'COST',
        timeUnit: 'MONTHLY',
        budgetLimit: {
          amount: 5,
          unit: 'USD',
        },
      },
      notificationsWithSubscribers: [
        {
          notification: {
            notificationType: 'ACTUAL',
            comparisonOperator: 'GREATER_THAN',
            threshold: 80,
            thresholdType: 'PERCENTAGE',
          },
          subscribers: [{ subscriptionType: 'EMAIL', address: BUDGET_ALERT_EMAIL }],
        },
        {
          notification: {
            notificationType: 'ACTUAL',
            comparisonOperator: 'GREATER_THAN',
            threshold: 100,
            thresholdType: 'PERCENTAGE',
          },
          subscribers: [{ subscriptionType: 'EMAIL', address: BUDGET_ALERT_EMAIL }],
        },
      ],
    });
  }
}
