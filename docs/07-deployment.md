# 07. Deployment

## Runtime Files

- `Dockerfile`: multi-stage image (`deps`, `builder`, `runner`, `dev`)
- `docker-compose.yml`: local dev topology with PostgreSQL + MinIO + app
- `docker-compose.prod.yml`: production topology with migrate/bootstrap/app/caddy services
- `Caddyfile`: reverse proxy and baseline security headers
- `next.config.mjs`: Next.js runtime config (standalone output, redirects, image host patterns)

## Local Development Topology

From `docker-compose.yml`:

- `db`: PostgreSQL 16
- `minio`: S3-compatible object storage
- `minio-init`: bucket bootstrap helper
- `app`: Next.js dev app
- optional `app-prod` profile for production-like runner target

## Production Topology

From `docker-compose.prod.yml`:

- `db`: PostgreSQL
- `migrate`: Prisma migration deploy job
- `bootstrap`: admin bootstrap job
- `app`: Next.js standalone runtime
- `caddy`: public reverse proxy + TLS termination

Deployment order is controlled through `depends_on` and health checks.

## Build and Run Commands

- Local app: `npm run dev`
- Local containers: `npm run docker:dev`
- Local prod-profile containers: `npm run docker:prod`
- Production compose: `npm run docker:prod:https`
- Stop production compose: `npm run docker:prod:https:down`

## Next.js Production Notes

From `next.config.mjs`:

- `output: 'standalone'`
- redirects `/` to `/home`
- production source maps disabled
- compression enabled
- image remote patterns sourced from `image-hosts.config.mjs`

## Environment Classes

- local dev (`.env`, `.env.local`)
- production (`.env.production`)
- shareable templates (`.env.example`, `.env.production.example`)

## Required Environment Groups

- app/auth: `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`
- db: `DATABASE_URL` (or compose-specific Docker DB URL)
- admin bootstrap: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `ADMIN_USER_ID`
- email: `SMTP_*`, `MAIL_BRAND_NAME`
- storage: `STORAGE_PROVIDER`, `S3_*`, `UPLOADTHING_*`
- abuse controls: `CONTACT_*`, `PASSWORD_RESET_*`

## Health and Readiness

- endpoint: `GET /api/health`
- compose health checks validate app and DB readiness
- caddy depends on app service startup
