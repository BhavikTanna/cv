import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { GitHubDeployStack } from './github-deploy-stack';

const env = { account: '111111111111', region: 'us-east-1' };

function synth(context: Record<string, string> = {}) {
  const app = new cdk.App({ context });
  return Template.fromStack(new GitHubDeployStack(app, 'Test', { env }));
}

describe('GitHubDeployStack', () => {
  // The repository is public, so this condition is the whole security model:
  // anything looser would let a fork, a pull request or another branch deploy.
  it('trusts only the main branch of this repository', () => {
    synth().hasResourceProperties('AWS::IAM::Role', {
      AssumeRolePolicyDocument: {
        Statement: [
          Match.objectLike({
            Action: 'sts:AssumeRoleWithWebIdentity',
            Condition: {
              StringEquals: {
                'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
                'token.actions.githubusercontent.com:sub': 'repo:BhavikTanna@8642694/cv@1335427949:ref:refs/heads/main',
              },
            },
          }),
        ],
      },
    });
  });

  it('uses an exact match, never a wildcard, on the token subject', () => {
    const roles = synth().findResources('AWS::IAM::Role');
    const policy = JSON.stringify(Object.values(roles)[0].Properties.AssumeRolePolicyDocument);
    expect(policy).not.toContain('StringLike');
    expect(policy).not.toMatch(/sub[^,]*\*/);
  });

  it('can do nothing but assume the CDK bootstrap roles', () => {
    synth().hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: {
        Statement: [
          {
            Action: 'sts:AssumeRole',
            Effect: 'Allow',
            Resource: { 'Fn::Join': ['', ['arn:', { Ref: 'AWS::Partition' }, ':iam::111111111111:role/cdk-hnb659fds-*']] },
          },
        ],
      },
    });
  });

  it('creates the GitHub OIDC provider unless one is passed in', () => {
    synth().resourceCountIs('AWS::IAM::OIDCProvider', 1);
    synth({ githubOidcProviderArn: 'arn:aws:iam::111111111111:oidc-provider/token.actions.githubusercontent.com' })
      .resourceCountIs('AWS::IAM::OIDCProvider', 0);
  });
});
