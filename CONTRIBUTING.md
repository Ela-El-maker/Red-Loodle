# Contributing

## Local setup

1. Install dependencies: `npm install`
2. Copy env template:
   - `cp .env.example .env`
   - `cp .env.example .env.local`
   - PowerShell: `Copy-Item .env.example .env; Copy-Item .env.example .env.local`
3. Start Postgres: `docker compose up -d db`
4. Apply migrations + seed: `npm run db:migrate && npm run db:seed`
5. Start dev server: `npm run dev`

Optional Docker workflow:

- Start: `npm run docker:dev`
- Stop: `npm run docker:dev:down`

## Before opening a PR

Run the full local gate:

```bash
npm run check
```

Ensure production build passes:

```bash
npm run build
```

## Coding standards

- TypeScript strict mode is enabled.
- ESLint + Prettier are enforced.
- Keep changes scoped and add/adjust tests where behavior changes.
