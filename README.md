# bhaviktanna.dev

Two sites, one domain, one CloudFront distribution, one deploy.

| Route                          | What                    | Source                  |
| ------------------------------ | ----------------------- | ----------------------- |
| `bhaviktanna.dev`              | CV                      | [app/](app)             |
| `bhaviktanna.dev/brickwords`   | Brickwords, a word game | [game/](game)           |
| —                              | AWS CDK for both        | [infra/](infra)         |

Yarn 4 workspaces, pinned by the `packageManager` field. `corepack enable` will
put the right version on your path.

## Develop

```bash
yarn install
```

One install covers all three workspaces.

| Script                  | What it does                                     |
| ----------------------- | ------------------------------------------------ |
| `yarn dev`              | Both apps; the CV on http://localhost:5173 proxies `/brickwords` to the game |
| `yarn dev:cv`           | CV only on http://localhost:5173                 |
| `yarn dev:game`         | Game on http://localhost:5174/brickwords/        |
| `yarn build`            | Build both apps                                  |
| `yarn test`             | Tests for both apps and the infra                |
| `yarn lint`             | oxlint over both apps                            |
| `yarn check`            | lint + infra typecheck + test + build (what CI runs) |
| `yarn diff`             | Build, then show what a deploy would change      |
| `yarn deploy`           | Build both and deploy the stack                  |

The two dev servers use fixed, different ports with `strictPort`, so running
both at once works and neither can silently move to a port you are not looking
at.

## Deploy

Pushes to `main` deploy automatically through GitHub Actions
([.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml)); pull requests
are linted, tested and built.

**Step-by-step guide: [DEPLOY.md](DEPLOY.md)** — the pipeline's one-off setup,
deploying by hand, checking it worked, rolling back and troubleshooting. The
short version of a manual deploy:

One stack deploys both sites. Requires AWS credentials, and for a new
account/region a one-off bootstrap:

```bash
yarn workspace cv-infra cdk bootstrap
```

Then:

```bash
yarn deploy
```

That builds `app/dist` and `game/dist`, uploads both, and invalidates the
CloudFront cache. `yarn diff` first if you want to see the change set.

### How it is wired

The CV is served from the distribution's default behaviour at the root. The game
gets **two extra cache behaviours** and **its own bucket**. Three details are
load-bearing, and each fails by silently serving the CV instead of the game:

- **Two behaviours, not one.** A path pattern of `/brickwords/*` does *not*
  match `/brickwords`, which would fall through to the default behaviour.
- **A viewer-request function.** CloudFront's `defaultRootObject` only resolves
  `/`, so `/brickwords/` would ask S3 for a key that does not exist. S3 404s,
  and the distribution's error responses turn that into the CV's `index.html`.
  Those responses are **distribution-wide, not per-behaviour**, so they cannot
  be overridden for this path — the fix is to stop the origin 404ing at all.
  Source and tests: [infra/cloudfront/rewrite-index.js](infra/cloudfront/rewrite-index.js).
- **A separate bucket for the game.** The CV's deployment prunes with `--delete`
  at the bucket root, so sharing one bucket would mean a single forgotten
  `exclude` silently wiping the game.

Uploads are ordered: fingerprinted assets first with a one-year immutable cache,
then `index.html` with `no-cache`. A visitor therefore never receives an index
that references assets which have not landed yet, and `index.html` is the only
path worth invalidating because everything else is content-hashed.

### If /brickwords ever serves the CV

The distribution returns its `index.html` with a **200** for anything its origin
will not serve — including a *permission* failure, not just a missing file. So a
broken bucket policy looks identical to "the route was never set up". Request an
asset you know exists:

```bash
curl -sI https://bhaviktanna.dev/brickwords/assets/<hashed>.js | head -3
```

`content-type: text/html` at ~1.2KB means the origin refused and you are looking
at the CV's HTML under a JavaScript URL.

### Custom domain

The apex domain, its ACM certificate and the Route 53 alias records are all in
the stack. A certificate for CloudFront must live in **us-east-1**, which is
where this stack deploys.
