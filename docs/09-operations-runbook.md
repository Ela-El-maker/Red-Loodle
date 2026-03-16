# 09. Operations Runbook

## Before First Run

1. copy env templates:
   - `Copy-Item .env.example .env`
   - `Copy-Item .env.production.example .env.production`
2. install dependencies: `npm install`
3. start local services: `docker compose up -d db minio minio-init`
4. run migrations: `npm run db:migrate`
5. bootstrap/seed: `npm run db:bootstrap` then `npm run db:seed`
6. start app: `npm run dev`

## Common Commands

- regenerate Prisma client: `npm run db:generate`
- check migration status: `npm run db:migrate:status`
- deploy migrations: `npm run db:migrate:deploy`
- bring dev compose down: `npm run docker:dev:down`

## Incident: Admin Cannot Log In

1. verify `NEXTAUTH_SECRET` and `NEXTAUTH_URL`
2. verify DB is reachable and user exists with `ADMIN` role
3. re-bootstrap admin with `npm run db:bootstrap`
4. check password reset flow for locked out admin

## Incident: Password Reset Emails Not Arriving

1. verify `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
2. verify `SMTP_FROM_EMAIL` and sender policy
3. inspect application logs around `requestPasswordResetCode`
4. test with a known mailbox and check spam folder

## Incident: Uploads Failing

1. verify active `STORAGE_PROVIDER`
2. if `local`, verify app can write to filesystem path for `public/uploads`
3. if `s3/minio`, verify bucket credentials and endpoint/CORS
4. if `uploadthing`, verify token/app id and service availability
5. verify presign endpoint response and client PUT/POST request status

## Incident: Contact Form Rate-Limited Too Aggressively

1. inspect `CONTACT_*` thresholds in env
2. confirm fingerprint salt consistency per environment
3. inspect `ContactRateLimit` rows for blocked fingerprints
4. tune thresholds and redeploy

## Production Release Checklist

1. ensure `.env.production` is present on server and not in git
2. run `npm run check`
3. run production compose deployment
4. verify `/api/health`
5. verify admin login and one create/update action
6. verify public pages and media assets
7. verify caddy proxy and TLS status

## Backup and Recovery Notes

- primary state is PostgreSQL and external storage provider
- back up PostgreSQL volumes or managed DB snapshots
- if using object storage, ensure bucket versioning/backup policy
- restore DB first, then verify app with matching environment settings
