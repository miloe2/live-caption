# Deployment Plan

This plan is for turning the working MVP into a portfolio-ready deployment with GitHub Actions, Docker validation, and a low-cost hosting path.

## Current State

- Next.js App Router app is implemented.
- Docker files exist:
  - `Dockerfile`
  - `docker-compose.yml`
  - `.dockerignore`
- `next.config.ts` uses `output: "standalone"`.
- `SONIOX_API_KEY` is server-only.
- `.env.local` is ignored by Git.
- `.env.example` is committed as a blank template.

## Current Decision

- Do not pay for a VPS yet.
- Use Vercel for the actual app deployment when needed.
- Keep Docker in the repo and validate it in CI.
- Add GitHub Actions for lint/build and Docker build checks.

## Goals

1. Run the app locally with Docker.
2. Add GitHub Actions CI for lint/build.
3. Add Docker image build validation.
4. Deploy to Vercel when a public URL is needed.
5. Add production secrets safely.
6. Document the public portfolio deployment.

## Phase 1: Local Docker Setup

Install Docker on the local machine.

Ubuntu 24.04 recommended path:

- Install Docker Engine from Docker's official apt repository.
- Install Docker Compose plugin.
- Add the user to the `docker` group if desired.
- Restart shell/session after group change.

Validation commands:

```bash
docker --version
docker compose version
docker compose up --build
```

Expected result:

- App is available at `http://localhost:3000`.
- `SONIOX_API_KEY` is read from `.env.local`.
- Image build does not require the API key.

## Phase 2: CI Baseline

Create `.github/workflows/ci.yml`.

CI should run on:

- `push` to `main`
- `pull_request` to `main`

Jobs:

```bash
npm ci
npm run lint
npm run build
```

Notes:

- CI does not need `SONIOX_API_KEY` for build.
- Do not run live Soniox integration tests in CI.
- Keep API key only in deployment environment secrets.

## Phase 3: Docker Build Check

Add a CI job or step:

```bash
docker build -t live-caption:ci .
```

This verifies:

- Standalone build works inside Docker.
- `.dockerignore` is correct.
- Runtime image does not depend on local files.

Optional later:

- Push image to GitHub Container Registry.
- Tag image with commit SHA.

## Phase 4: Deployment Target

Choose one deployment target.

Current recommended path:

### Option A: Vercel

Good for the actual live app.

Pros:

- Lowest operational overhead.
- Fast to connect to GitHub.
- HTTPS and preview deploys are automatic.
- Good enough for a portfolio demo.

Cons:

- Does not use the Docker image at runtime.
- `/api/soniox/temporary-key` still needs protection.

Deployment requirements:

- Add `SONIOX_API_KEY` in Vercel environment variables.
- Do not expose any `NEXT_PUBLIC_*` Soniox key.
- Protect the temporary key endpoint with access control if public access is possible.

### Option B: VPS + Docker Compose

Deferred for later.

Requirements:

- Small VPS
- Domain or subdomain
- Docker installed
- Reverse proxy with HTTPS

Possible stack:

- Docker Compose
- Caddy or Nginx Proxy Manager
- GitHub Actions SSH deploy

Secrets needed in GitHub:

- `SSH_HOST`
- `SSH_USER`
- `SSH_PRIVATE_KEY`
- `SONIOX_API_KEY`

Deployment flow:

```text
push main
→ GitHub Actions builds/tests
→ SSH into VPS
→ git pull or docker image pull
→ docker compose up -d --build
```

### Option C: Render / Railway / Fly.io

Good for faster deployment.

Requirements:

- Connect GitHub repo.
- Configure Docker deployment or Node build.
- Add `SONIOX_API_KEY` in provider dashboard.

Pros:

- Faster setup.
- HTTPS is automatic.

Cons:

- Less infra portfolio value than VPS.
- Free tiers may sleep or have limits.

## Phase 5: Production Safety

Before public portfolio deployment:

- Protect `/api/soniox/temporary-key`.
- Reduce Soniox session max duration.
- Add client-side auto-stop.

Recommended temporary key settings:

```ts
expires_in_seconds: 300
single_use: true
max_session_duration_seconds: 5400
```

Recommended app behavior:

- Auto-stop after 90 minutes.
- Show warning after 85 minutes.
- Stop if browser tab is hidden for a long period.

Access protection options:

- Simple shared access code.
- Deployment platform password protection.
- Restrict by IP if practical.

## Phase 6: GitHub Actions Deployment

For VPS deployment, create workflow:

```text
.github/workflows/deploy.yml
```

Trigger:

- manual `workflow_dispatch`
- or push to `main` after CI passes

Steps:

1. Checkout repo.
2. Run CI checks.
3. Build Docker image.
4. SSH to server.
5. Update app.
6. Restart container.
7. Health check `/`.

Health check:

```bash
curl -f https://your-domain.example
```

Do not print secrets in logs.

## Phase 7: Portfolio Polish

Add README sections:

- Problem statement
- Architecture diagram
- Security model
- Why temporary Soniox keys are used
- Mobile-first UI decisions
- Docker deployment
- CI/CD workflow
- Known limits

Suggested diagram:

```text
Browser
  ├─ Microphone capture
  ├─ POST /api/soniox/temporary-key
  └─ Soniox real-time WebSocket

Next.js
  └─ Server-only SONIOX_API_KEY → temporary key

Soniox
  └─ Real-time STT + one-way translation
```

## Open Decisions

- Deployment target: Vercel now, VPS later if needed.
- Public access protection method.
- Auto-stop duration.
- Whether to publish Docker image to GHCR.
- Whether to remove `ui-mocks/` from production build or keep it for portfolio context.

## Recommended Next Steps

1. Add GitHub Actions CI for `lint` and `build`.
2. Add a GitHub Actions Docker build check.
3. Deploy the app to Vercel when you want a public demo URL.
4. Keep the Docker path documented for portfolio credibility.
5. Revisit VPS only if you want to demonstrate infra work later.

## Suggested Next Work Order

1. Install Docker locally.
2. Run `docker compose up --build`.
3. Add CI workflow.
4. Add Docker build workflow.
5. Choose deployment target.
6. Add production access protection.
7. Add auto-stop safety.
8. Deploy.
9. Update README with final architecture and deployment notes.
