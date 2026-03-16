# 05. Auth and Security

## Authentication Stack

- Provider: NextAuth Credentials (`src/lib/auth.ts`)
- Session strategy: JWT
- Entry page: `/admin/login`
- Guard helper: `requireAdminSession()`

## Route Protection

`src/middleware.ts` applies protection to `/admin/:path*`.

Public exceptions:

- `/admin/login`
- `/admin/forgot-password`
- `/admin/reset-password`

All other admin routes require a token where `role === ADMIN`.

Additionally, admin responses receive:

- `X-Robots-Tag: noindex, nofollow, noarchive`

## Password Storage and Verification

- Hash algorithm via `bcryptjs`
- Credentials are checked server-side through Prisma user lookup and bcrypt compare

## Password Reset Hardening

Implemented in `src/lib/auth/password-reset.ts` and corresponding API routes.

Controls:

- one-time hashed verification code
- expiration window (`PASSWORD_RESET_CODE_TTL_MINUTES`)
- request cooldown (`PASSWORD_RESET_REQUEST_COOLDOWN_SECONDS`)
- per-fingerprint rate limit window and block duration
- honeypot field detection
- minimum form fill time gate
- bounded verification attempts per token

Events generated:

- activity event for reset code issuance and successful reset
- optional notification event on sensitive auth actions

## Contact Endpoint Abuse Controls

Implemented in `src/lib/contact/guard.ts` and `src/app/api/contact/route.ts`.

Checks:

- honeypot trap
- minimum form completion time
- max links in content
- fingerprint rate limiting with temporary block window

Behavior:

- suspicious traffic can be silently accepted (`202`) or explicitly blocked (`400`/`429`) depending on verdict path

## Security Headers and Edge Proxy

`Caddyfile` currently applies:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`

## Secrets and Configuration

Sensitive values must come from environment variables, including:

- `NEXTAUTH_SECRET`
- `DATABASE_URL`
- SMTP credentials
- storage credentials (`S3_*`, `UPLOADTHING_*`)

Never commit runtime secret files.

## Hardening Checklist (Recommended)

- keep `NEXTAUTH_SECRET` strong and unique per environment
- rotate SMTP and storage credentials regularly
- disable development fallback secrets in production
- keep dependencies patched (`npm audit` and scheduled updates)
- run lint/type/test checks in CI before deploy
