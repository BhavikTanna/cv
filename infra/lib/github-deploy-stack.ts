import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';

/** The only repository, and the only branch, allowed to deploy. */
export const GITHUB_REPO = 'BhavikTanna/cv';
export const DEPLOY_BRANCH = 'main';

/*
  The repository uses GitHub's immutable OIDC subject, which carries the owner
  and repository IDs as well as their names. The IDs never change, so if the
  repository were renamed or deleted, someone recreating "BhavikTanna/cv"
  would get different IDs and could not deploy here.

  Read the prefix with:
    gh api repos/BhavikTanna/cv/actions/oidc/customization/sub --jq .sub_claim_prefix
*/
export const GITHUB_SUBJECT_PREFIX = 'repo:BhavikTanna@8642694/cv@1335427949';

const GITHUB_OIDC_HOST = 'token.actions.githubusercontent.com';

// The qualifier `cdk bootstrap` uses unless told otherwise. The deploy role
// only ever acts through the bootstrap roles, which carry the real permissions.
const CDK_QUALIFIER = 'hnb659fds';

/**
 * Lets GitHub Actions deploy CvInfraStack without any stored AWS keys.
 *
 * GitHub issues each workflow run a short-lived OIDC token; AWS trusts it only
 * when it comes from this repository's main branch, and trades it for an hour
 * of credentials on the role below. The repository is public, so the trust is
 * pinned to an exact subject: pull requests, forks and other branches get a
 * different subject and are refused.
 *
 * Deployed once, by hand (see DEPLOY.md), and deliberately kept out of the
 * pipeline: a pipeline that could edit its own trust policy could widen it.
 */
export class GitHubDeployStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // One per account per URL. If another project already created it, import
    // it instead: pass -c githubOidcProviderArn=<arn> to cdk deploy.
    const existingProviderArn = this.node.tryGetContext('githubOidcProviderArn') as string | undefined;
    const provider = existingProviderArn
      ? iam.OidcProviderNative.fromOidcProviderArn(this, 'GitHubOidc', existingProviderArn)
      : new iam.OidcProviderNative(this, 'GitHubOidc', {
          url: `https://${GITHUB_OIDC_HOST}`,
          clientIds: ['sts.amazonaws.com'],
        });

    const role = new iam.Role(this, 'GitHubDeployRole', {
      description: `Assumed by GitHub Actions in ${GITHUB_REPO} (${DEPLOY_BRANCH} only) to run cdk deploy`,
      maxSessionDuration: cdk.Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(provider.oidcProviderArn, {
        StringEquals: {
          [`${GITHUB_OIDC_HOST}:aud`]: 'sts.amazonaws.com',
          [`${GITHUB_OIDC_HOST}:sub`]: `${GITHUB_SUBJECT_PREFIX}:ref:refs/heads/${DEPLOY_BRANCH}`,
        },
      }),
    });

    // Least privilege the CDK way: this role can do nothing itself except
    // assume the roles `cdk bootstrap` created (deploy, publish assets, look
    // up the hosted zone), which hold the permissions a deploy needs.
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['sts:AssumeRole'],
        resources: [`arn:${this.partition}:iam::${this.account}:role/cdk-${CDK_QUALIFIER}-*`],
      }),
    );

    new cdk.CfnOutput(this, 'DeployRoleArn', {
      value: role.roleArn,
      description: 'Set this as the AWS_DEPLOY_ROLE_ARN variable in the GitHub repository',
    });
  }
}
