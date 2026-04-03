# CLAUDE.md

## Project overview

Full-stack app that schedules and automates ticket purchases on the CP (Comboios de Portugal) website using Playwright. Users schedule purchases through an Angular web UI; at the scheduled time, the server launches a headless Chromium browser, logs in, searches for the train, selects it, fills passenger info, and stops at the payment page for manual completion.

## Repository structure

```
cp-auto-purchase/
├── client/                   Angular 21 SPA (standalone components)
│   ├── src/app/
│   │   ├── app.ts / app.html / app.scss   Root component + toolbar
│   │   ├── app.routes.ts                  / → PurchaseList, /new → CreatePurchase
│   │   └── purchases/
│   │       ├── purchase.model.ts          Shared TypeScript interfaces
│   │       ├── purchases.service.ts       HTTP service (/api/purchases)
│   │       ├── purchase-list/             Table of all purchases
│   │       └── create-purchase/           Schedule-a-purchase form
│   ├── proxy.conf.json                    Dev: proxies /api → localhost:3000
│   └── angular.json
├── server/                   Express 5 API + Playwright automation
│   ├── pages/                Playwright page objects
│   │   ├── loginPage.ts
│   │   ├── mainPage.ts
│   │   ├── passengerInformationPage.ts
│   │   └── searchResultsPage.ts
│   ├── config.ts             Reads credentials from env vars
│   ├── index.ts              Standalone CLI entry point (for testing automation)
│   ├── purchaseRunner.ts     Orchestrates Playwright; stops before payment
│   ├── scheduler.ts          node-schedule wrapper; reloads pending jobs on restart
│   ├── server.ts             Express 5 API server; serves Angular dist in production
│   └── store.ts              JSON file persistence (db.json)
├── Dockerfile                Multi-stage: Angular build → TS compile → runtime
├── docker-compose.yml
└── tsconfig.json             Server TypeScript config (module: Node16, CJS output)
```

## Development commands

Always use full nvm binary paths in Bash — the shell is non-interactive and nvm lazy-load causes infinite recursion otherwise:

```bash
# Start both servers (hot reload)
~/.nvm/versions/node/v22.15.0/bin/node node_modules/.bin/ts-node server/server.ts
cd client && ~/.nvm/versions/node/v22.15.0/bin/node node_modules/.bin/ng serve

# Or via npm scripts (works in user's terminal, not Claude Code Bash tool)
npm run server   # Express on :3000
npm run client   # Angular on :4200, proxies /api → :3000
npm run dev      # Both concurrently
```

## Running with Docker

```bash
cp .env.example .env  # fill in credentials
docker-compose up -d
# App available at http://localhost:3000
```

Data persists in a named Docker volume (`cp_data`, mounted at `/data/db.json`).

## Key architecture decisions

### Angular
- **Angular 21 standalone components** — no NgModules. Flat file naming: `app.ts` not `app.component.ts`.
- **`inject()` pattern** for dependency injection in all components to avoid `TS2729` field initializer order issues.
- **`provideNativeDateAdapter()`** in `app.config.ts` for `MatDatepickerModule`.
- **Angular Material M3** — CP brand colors applied via CSS custom properties in `client/src/styles.scss` overriding `--mat-sys-*` tokens.
- **Proxy** (`client/proxy.conf.json`) forwards `/api` to Express on port 3000 in dev.
- **`angular.json` styles** reference Material prebuilt theme by direct file path (`node_modules/@angular/material/prebuilt-themes/azure-blue.css`) not by package name — this avoids Yarn PnP interference from `~/.pnp.cjs` when esbuild traverses up the filesystem.

### Server
- **Express 5** wildcard route uses regex `app.get(/.*/, ...)` — Express 5 no longer accepts `"*"`.
- **`node-schedule`** schedules jobs at exact datetime; `initializeScheduler()` reloads all `pending` jobs from `db.json` on server restart.
- **`crypto.randomUUID()`** instead of the `uuid` npm package (v13 is ESM-only, incompatible with CJS ts-node).
- **`DB_PATH` env var** overrides the default `db.json` location — used by Docker to write to a named volume (`/data/db.json`).
- **`HEADLESS=true`** env var controls whether Playwright launches a visible browser. Always `true` in Docker.
- **Angular dist** is served statically in production (when `client/dist/client/browser/` exists). In dev mode that directory is absent, so the fallback route is skipped and Angular runs on its own dev server.

### Playwright automation
- Uses **Chromium only** (`chromium.launch()`).
- Always launches with `--no-sandbox --disable-setuid-sandbox` for Docker compatibility.
- Automation stops **before payment** (`fillPassengerInfoWithoutPayment` does not click "Avançar para pagamento"), then waits 10 minutes for the user to complete payment manually in the visible browser.
- Page objects live in `server/pages/`. They are imported by `purchaseRunner.ts` and `index.ts`.

## Environment variables

| Variable | Used by | Description |
|---|---|---|
| `EMAIL` | `config.ts` | CP login email |
| `PASSWORD` | `config.ts` | CP login password |
| `CP_CARD_NUMBER` | `config.ts` | CP card number (Passe Ferroviário Verde) |
| `CITIZEN_CARD_NUMBER` | `config.ts` | Cartão de Cidadão number |
| `HEADLESS` | `purchaseRunner.ts` | `"true"` = headless Chromium; default visible |
| `DB_PATH` | `store.ts` | Override path for `db.json`; defaults to `../db.json` relative to `server/` |
| `PORT` | `server.ts` | HTTP port; default `3000` |

## Known gotchas

- **nvm in Claude Code's Bash tool** — nvm lazy-load functions in `.zshrc` cause `FUNCNEST` overflow in non-interactive shells. Always use full binary paths: `~/.nvm/versions/node/v22.15.0/bin/node`, etc.
- **CP public API is dead** — `api.cp.pt/cp-api/oauth/token` returns 404. Both the `comboios` npm package and the `R1C4RDO13/CP_API` GitHub repo use this defunct endpoint. Do not attempt to integrate them.
- **TypeScript `tsc` output structure** — `tsc` infers `rootDir` as `server/` (the only source directory), so compiled output goes directly into `dist/` without a `server/` subdirectory. The Dockerfile copies from `/build/dist` to `/app/server`.
- **`module: "Node16"` + CJS** — `package.json` has no `"type"` field, so TypeScript compiles to CJS. Imports without `.js` extensions (e.g., `from "./store"`) work fine in both ts-node (dev) and compiled CJS (production/Docker).
