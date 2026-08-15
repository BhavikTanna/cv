# CV

Personal CV, built as a React + TypeScript SPA and deployed to AWS (S3 + CloudFront) via CDK.

## Structure

- [app/](app) — React + TypeScript SPA (Vite)
- [infra/](infra) — AWS CDK app defining the S3 bucket + CloudFront distribution

## Develop

```bash
yarn install
yarn dev
```

## Build

```bash
yarn build
```

## Deploy

Requires AWS credentials configured locally (`aws configure` or an SSO profile) and, for a new
account/region, one-time CDK bootstrapping:

```bash
yarn workspace cv-infra cdk bootstrap
```

Then, to build the app and deploy the stack:

```bash
yarn deploy
```

This builds `app/dist` and runs `cdk deploy`, which uploads the build to S3 and invalidates the
CloudFront cache. The stack outputs the CloudFront domain name to visit the site.
