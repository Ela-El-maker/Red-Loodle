# 04. API Map

This page maps server API handlers in `src/app/api`.

## Health

- `GET /api/health`
  - Purpose: liveness check for runtime/container health probes.

## Authentication

- `POST /api/auth/[...nextauth]`
  - Purpose: NextAuth credentials session endpoints.
- `POST /api/auth/password-reset/request`
  - Purpose: request password reset verification code.
  - Controls: anti-spam, rate limits, cooldown.
- `POST /api/auth/password-reset/reset`
  - Purpose: verify code and set a new password.

## Projects

- `GET /api/projects/public`
  - Purpose: list publicly visible projects.
- `GET /api/projects/public/[slug]`
  - Purpose: read one public project detail.
- `GET /api/projects/admin`
  - Purpose: admin list/filter projects.
- `POST /api/projects/admin`
  - Purpose: create project.
- `PATCH /api/projects/admin/[id-or-slug]`
  - Purpose: update project.
- `DELETE /api/projects/admin/[id-or-slug]`
  - Purpose: delete project.

## Reflections

- `GET /api/reflections/public`
- `GET /api/reflections/admin`
- `POST /api/reflections/admin`
- `PATCH /api/reflections/admin/[id]`
- `DELETE /api/reflections/admin/[id]`

## Settings and Content

- `GET /api/settings/public`
- `GET /api/settings/admin`
- `PUT/PATCH /api/settings/admin`
- Related admin pages and actions for home/about content use internal server actions and/or dedicated endpoints under `src/app/admin/*`.

## Contact and Messages

- `POST /api/contact`
  - Purpose: receive public contact form.
  - Controls: zod validation, honeypot, min-fill-time, link limits, fingerprint-based rate limiting.
- `GET /api/messages/admin`
- `PATCH /api/messages/admin/[id]`
- `DELETE /api/messages/admin/[id]`

## Activity and Notifications

- `GET /api/activity/admin`
- `DELETE /api/activity/admin`
- `GET /api/notifications/admin`
- `PATCH /api/notifications/admin/[id]`
- `DELETE /api/notifications/admin/[id]`

## Uploads

- `POST /api/uploads/presign`
  - Purpose: generate upload target and public URL metadata.
  - Auth: admin required.
- `PUT /api/uploads/local`
  - Purpose: local filesystem upload path.
- `PUT /api/uploads/s3`
  - Purpose: server-proxy upload for S3 mode when proxy is enabled.
- `POST /api/uploads/uploadthing`
  - Purpose: UploadThing transport endpoint.

## Error Contract Pattern

Most handlers return JSON with shape similar to:

- success: `{ ok: true, ... }`
- failure: `{ ok: false, error: string }`

Status codes vary by use-case, including `400`, `401`, `404`, `429`, and `500`.
