# TA Live Agency Portal

A React, TypeScript, and Vite portal for agency dashboards, host management,
salary reports, and coin transactions.

## Setup and build

The project expects Node.js, pnpm, and a `package.json` manifest. The manifest is
currently missing from this workspace and must be restored before dependencies
can be installed or the app can be built.

Once the manifest is restored, configure the Vite environment variables for the
API and Firebase (see `src/Firebase/Firebase.config.ts` and `Dockerfile`), then
run `pnpm install`, `pnpm dev` for development, or `pnpm run build` for a
production build. Values prefixed with `VITE_` are exposed to the browser and
must not contain secrets.

## Production deployment

After restoring `package.json`, configure the production `VITE_` values in a
local `.env` file or the deployment environment, then run:

```sh
docker compose up -d --build
```

The container listens on `127.0.0.1:8080` by default; set `AGENCY_PORT` to
change the host port. Use a reverse proxy with HTTPS to expose it publicly.
Vite embeds these values at build time, so rebuild the image after changing
them. The `.env` files are excluded from the Docker build context; Compose
passes the required values as build arguments.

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
