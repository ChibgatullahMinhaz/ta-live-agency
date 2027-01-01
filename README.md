# TA Live Agency Portal

A React, TypeScript, and Vite portal for agency dashboards, host management,
salary reports, and coin transactions.

## Setup and build

The project expects Node.js, pnpm, and a `package.json` manifest. The manifest is
currently missing from this workspace and must be restored before dependencies
can be installed or the app can be built.

Once the manifest is restored, ensure its package-manager setting is compatible
with pnpm 11.15.1 and that it defines a `build` script. Configure the Vite
environment variables for the API and Firebase (see
`src/Firebase/Firebase.config.ts` and `Dockerfile`), then run
`pnpm install --frozen-lockfile`, `pnpm dev` for development, or
`pnpm run build` for a production build. Values prefixed with `VITE_` are exposed
to the browser and must not contain secrets.

## Production deployment

After restoring `package.json`, configure the production `VITE_` values in a
local `.env` file or the deployment environment, then run:

```sh
docker compose -p ta-live-agency up -d --build --remove-orphans
```

The instance listens on `127.0.0.1:3205`. The command removes obsolete containers
belonging to the `ta-live-agency` Compose project. Use an HTTPS reverse proxy
to expose it publicly. Vite embeds these values at build time,
so rebuild the image after changing them. The `.env` files are excluded from
the Docker build context; Compose passes the values as build arguments. The
health check verifies that Nginx serves the page, not that Firebase or the API
works.

The local image is named `local/ta-live-client-agency:latest` by default. Set
`DOCKER_HUB_USERNAME` and `IMAGE_TAG` to select a registry image.

### GitHub Actions deployment

After the manifest is restored, pull requests to `main` build the app and a
Docker image using placeholder Vite values. Pushes to `main` build and publish
the image with production values and deploy the commit-SHA tag to the VPS.

Set these GitHub Actions repository secrets:

- `DOCKER_HUB_USERNAME` and `DOCKER_HUB_TOKEN` with push access to
  `ta-live-client-agency`.
- `VPS_HOST`, `VPS_USERNAME`, `VPS_SSH_KEY`, `VPS_HOST_FINGERPRINT` (the
  SHA256 SSH host-key fingerprint verified through a trusted channel), and
  `VPS_APP_DIR` (an existing writable directory dedicated to this app).
- `VITE_BASE_URL`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
  `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
  `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID` are required.
  Configure `VITE_FIREBASE_DATABASE_URL`, `VITE_CLOUD_PUB`, and
  `VITE_FIREBASE_MEASUREMENT_ID` when needed. These values are public in the
  resulting bundle.

The VPS needs Docker Engine, Docker Compose with `up --wait` support, Docker
permissions for the SSH user, and available port 3205. Set up the
reverse proxy separately. The `production` GitHub environment can require
approval. Deployment removes obsolete containers in the `ta-live-agency`
Compose project and waits for the Nginx health check. With one instance,
deployment can cause downtime and does not automatically roll back on failure.

## App branding

`public/talivelogo.jpeg` is used for the favicon, login logo, and desktop/mobile
sidebar logo. Replace this file to update the app branding.

## Coin history

Coin history offers received/top-up categories, responsive table and card views,
refresh and cursor-based loading of older transactions. Search and summary
amounts cover **loaded records only**, not account-wide totals. Request failures
show retry actions; failures while refreshing or loading older activity preserve
the records already shown. Shared history presentation lives in
`src/Component/HistoryFeed.tsx` and `src/Component/HistoryTable.tsx`.

## Styling

Tailwind CSS v4 is integrated through `@tailwindcss/vite` in `vite.config.ts`.
After changing the Vite configuration, restart `pnpm dev`.
