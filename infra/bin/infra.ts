#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { InfraStack } from '../lib/infra-stack';
import { GitHubDeployStack } from '../lib/github-deploy-stack';

const app = new cdk.App();
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
};

// The sites. Deployed by the GitHub Actions pipeline on every push to main,
// or by hand with `yarn deploy`.
new InfraStack(app, 'CvInfraStack', { env });

// GitHub's permission to run the deploy above. Deployed once, by hand, with
// `yarn cdk deploy GitHubDeployStack`; never by the pipeline itself.
new GitHubDeployStack(app, 'GitHubDeployStack', { env });
