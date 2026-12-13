# Deploying bhaviktanna.dev

Both sites — the CV at `bhaviktanna.dev` and Brickwords at
`bhaviktanna.dev/brickwords` — ship together as one AWS CDK stack,
`CvInfraStack`, with one command. This guide covers the one-off setup, the
routine deploy, checking it worked, and getting back to a known-good version.

For *why* the infrastructure is wired the way it is, see
[How it is wired](README.md#how-it-is-wired) in the README.

## What a deploy creates and updates

All of it lives in [infra/lib/infra-stack.ts](infra/lib/infra-stack.ts), in
**us-east-1**:

| Resource                         | Purpose                                                     |
| -------------------------------- | ----------------------------------------------------------- |
| S3 bucket for the CV             | Holds `app/dist`. Private; only CloudFront can read it.     |
| S3 bucket for Brickwords         | Holds `game/dist` under `brickwords/`. Kept separate on purpose. |
| CloudFront distribution          | Serves both, HTTPS only, HTTP/2 and HTTP/3.                 |
| CloudFront Function              | Resolves `/brickwords/` to its `index.html`.                |
| ACM certificate                  | For `bhaviktanna.dev`, validated through Route 53 DNS.      |
| Route 53 A and AAAA records      | Point the apex domain at the distribution.                  |
| AWS Budget                       | Emails at 80% and 100% of $5 a month. Account-wide.         |

The Route 53 **hosted zone** for `bhaviktanna.dev` is *not* created by the
stack. It must already exist in the account, and the stack looks it up.

## One-off setup

You need this once per machine (and the bootstrap once per AWS account).

### 1. Tools

- **Node.js**, a current LTS release.
- **Yarn 4**, via Corepack. The exact version is pinned in `package.json`:

  ```bash
  corepack enable
  ```

- **AWS CLI v2**, to sign in. The CDK CLI itself is a dev dependency, so there
  is nothing to install globally.
- **Python 3 and reportlab**, only if you will regenerate the downloadable PDF
  (see [step 1 of a deploy](#1-update-the-content)):

  ```bash
  pip install reportlab
  ```

### 2. Install dependencies

From the repo root. One install covers the CV, the game and the infra:

```bash
yarn install
```

### 3. Sign in to AWS

Use credentials for the account that holds the `bhaviktanna.dev` hosted zone.
With IAM Identity Center (SSO), for example:

```bash
aws sso login --profile <your-profile>
```

```bash
export AWS_PROFILE=<your-profile>
```

Then check you are in the right account:

```bash
aws sts get-caller-identity
```

> **Region matters.** The stack must deploy to **us-east-1**, because CloudFront
> only accepts certificates from there. The CDK takes the region from your AWS
> profile and only falls back to us-east-1 when the profile has none. If your
> profile defaults elsewhere, override it for the session:
>
> ```bash
> export AWS_REGION=us-east-1
> ```

### 4. Bootstrap the account (first deploy only)

The CDK needs a small staging stack in the account before its first deploy.
It is harmless to run again:

```bash
yarn cdk bootstrap
```

## Deploying

### 1. Update the content

- **The CV page** reads everything from [app/src/data/cv.ts](app/src/data/cv.ts).
- **The downloadable PDF** (`app/public/bhavik-tanna-cv.pdf`) is *not*
  generated from that file. Its content is a hand-kept copy in
  [app/scripts/generate-cv-pdf.py](app/scripts/generate-cv-pdf.py). If you
  changed the CV, make the same change there, then regenerate it:

  ```bash
  python3 app/scripts/generate-cv-pdf.py
  ```

### 2. Check everything passes

Lint, all tests (CV, game and infra) and both production builds:

```bash
yarn check
```

### 3. Preview the change set

Builds both apps and shows what CloudFormation would change, without changing
anything:

```bash
yarn diff
```

A content-only change shows up as updated asset hashes on the `Deploy…`
resources. Anything touching the distribution, certificate, DNS records or
buckets deserves a closer read before going ahead.

### 4. Deploy

```bash
yarn deploy
```

This builds `app/dist` and `game/dist`, uploads both, and invalidates the
CloudFront cache. If the change adds IAM permissions or security-group rules,
the CDK stops and asks you to confirm first.

A routine content deploy takes a few minutes. The **first** deploy takes longer
— typically 10–20 minutes — mostly waiting for the certificate to validate and
the distribution to roll out.

When it finishes, it prints the stack outputs: `SiteUrl`, `BrickwordsUrl`,
`DistributionDomainName` and the two bucket names.

## Checking the deploy

The CV, and the PDF it links to:

```bash
curl -sI https://bhaviktanna.dev | head -3
```

```bash
curl -sI https://bhaviktanna.dev/bhavik-tanna-cv.pdf | grep -i content-type
```

Brickwords — the page title should be `Brickwords`, not the CV's:

```bash
curl -s https://bhaviktanna.dev/brickwords/ | grep -o '<title>[^<]*'
```

Then open both in a browser. A normal reload is enough: `index.html` is served
with `no-cache`, and every other file has a content hash in its name, so there
is no stale cache to fight.

If `/brickwords` shows the CV instead of the game, see
[If /brickwords ever serves the CV](README.md#if-brickwords-ever-serves-the-cv).

## Rolling back

The buckets are not versioned, so a rollback is a redeploy of an earlier
commit. With a clean working tree:

```bash
git checkout <good-commit>
```

```bash
yarn deploy
```

```bash
git switch main
```

## Troubleshooting

| Symptom                                                    | Likely cause and fix                                                                 |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `Unable to resolve AWS account to use`                     | Not signed in, or the SSO session expired. Repeat [step 3](#3-sign-in-to-aws).        |
| `This stack uses assets, so the toolkit stack must be deployed` | The account or region is not bootstrapped. Run `yarn cdk bootstrap`.           |
| Certificate error, or the stack appears in another region  | The profile's region is not us-east-1. `export AWS_REGION=us-east-1` and redeploy.   |
| Hosted zone lookup fails                                   | Wrong account, or the zone does not exist yet. The lookup is cached in `infra/cdk.context.json`; keep that file committed. |
| Deploy succeeds but the old site still shows               | The invalidation is still running; it usually clears within a few minutes.          |
| `/brickwords` serves the CV                                | See [the README check](README.md#if-brickwords-ever-serves-the-cv).                  |

## Taking it all down

This deletes the distribution, both buckets **and everything in them**, the
certificate, the DNS records and the budget. The hosted zone stays.

```bash
yarn cdk destroy
```
