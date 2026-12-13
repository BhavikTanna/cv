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

// The Brickwords game is a workspace in this repo (game/), served from this
// distribution at /brickwords. It gets its own bucket rather than a prefix in
// the CV's: the CV's deployment prunes with --delete at the root, so sharing a
// bucket would mean one forgotten exclude silently wiping the game.
const GAME_PATH = 'brickwords';

/*
  Viewer-request function for the game's behaviours only. See the file itself for
  why it exists; it has unit tests alongside it, which is why it is a real file
  rather than an inline string.
*/
const REWRITE_INDEX_PATH = path.join(__dirname, '..', 'cloudfront', 'rewrite-index.js');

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
    // Owned by this stack now, so CDK writes the OAC bucket policy itself —
    // no fixed name to agree on, and no "cannot update an imported bucket"
    // warning to explain away.
    const gameBucket = new s3.Bucket(this, 'BrickwordsBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const rewriteIndex = new cloudfront.Function(this, 'BrickwordsRewriteIndex', {
      code: cloudfront.FunctionCode.fromFile({ filePath: REWRITE_INDEX_PATH }),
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

    /*
      Two uploads, in this order, so a visitor never gets an index.html that
      points at assets which have not landed yet. Fingerprinted assets are safe
      to cache forever; index.html must not be cached at all, and is the only
      path worth invalidating because everything else is content-hashed.

      The key prefix matches Vite's `base` in game/vite.config.ts, so CloudFront
      can forward the request URI to S3 unchanged.
    */
    const gameAssets = new s3deploy.BucketDeployment(this, 'DeployBrickwordsAssets', {
      sources: [s3deploy.Source.asset(path.join(__dirname, '..', '..', 'game', 'dist'))],
      destinationBucket: gameBucket,
      destinationKeyPrefix: GAME_PATH,
      exclude: ['index.html'],
      prune: true,
      cacheControl: [
        s3deploy.CacheControl.setPublic(),
        s3deploy.CacheControl.maxAge(cdk.Duration.days(365)),
        s3deploy.CacheControl.immutable(),
      ],
    });

    const gameHtml = new s3deploy.BucketDeployment(this, 'DeployBrickwordsHtml', {
      sources: [s3deploy.Source.asset(path.join(__dirname, '..', '..', 'game', 'dist'))],
      destinationBucket: gameBucket,
      destinationKeyPrefix: GAME_PATH,
      exclude: ['*'],
      include: ['index.html'],
      prune: false,
      cacheControl: [s3deploy.CacheControl.noCache(), s3deploy.CacheControl.mustRevalidate()],
      distribution,
      // Both forms of the entry URL: each is cached as a separate object.
      distributionPaths: [`/${GAME_PATH}`, `/${GAME_PATH}/`, `/${GAME_PATH}/index.html`],
    });
    gameHtml.node.addDependency(gameAssets);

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

    new cdk.CfnOutput(this, 'BrickwordsUrl', {
      value: `https://${DOMAIN_NAME}/${GAME_PATH}`,
      description: 'The word game, served from this distribution',
    });

    new cdk.CfnOutput(this, 'BrickwordsBucketName', {
      value: gameBucket.bucketName,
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
