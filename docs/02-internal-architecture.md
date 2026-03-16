# 02. Internal Architecture

## Layered View

The codebase follows a pragmatic layered architecture:

- Presentation layer: Next.js pages/components (`src/app`, `src/components`)
- API boundary: route handlers (`src/app/api/*`)
- Domain/service layer: `src/lib/*`
- Persistence layer: Prisma repositories and schema (`src/lib/*/repository.ts`, `prisma/schema.prisma`)

## Route Topology

### Public Routes

- `src/app/home/*`
- `src/app/archive/*`
- `src/app/archive/[slug]/page.tsx`
- `src/app/tags/*`
- `src/app/reflections/*`
- `src/app/about/*`
- `src/app/contact/*`

### Admin Routes

- `src/app/admin/login/*`
- `src/app/admin/forgot-password/*`
- `src/app/admin/reset-password/*`
- `src/app/admin/page.tsx`
- `src/app/admin/projects/*`
- `src/app/admin/media/*`
- `src/app/admin/messages/*`
- `src/app/admin/activity/*`
- `src/app/admin/notifications/*`
- `src/app/admin/settings/*`
- `src/app/admin/home/*`
- `src/app/admin/about/*`
- `src/app/admin/reflections/*`

### API Routes (Selected)

- `src/app/api/auth/[...nextauth]/route.ts`
- `src/app/api/auth/password-reset/request/route.ts`
- `src/app/api/auth/password-reset/reset/route.ts`
- `src/app/api/projects/admin/*`
- `src/app/api/projects/public/*`
- `src/app/api/reflections/admin/*`
- `src/app/api/reflections/public/*`
- `src/app/api/settings/admin/*`
- `src/app/api/settings/public/*`
- `src/app/api/messages/admin/*`
- `src/app/api/contact/route.ts`
- `src/app/api/activity/admin/route.ts`
- `src/app/api/notifications/admin/route.ts`
- `src/app/api/uploads/presign/route.ts`
- `src/app/api/uploads/local/route.ts`
- `src/app/api/uploads/s3/route.ts`
- `src/app/api/uploads/uploadthing/route.ts`
- `src/app/api/health/route.ts`

## Cross-Cutting Controls

### Middleware Protection

`src/middleware.ts` enforces:

- `/admin/*` is protected except auth recovery pages
- role check for `ADMIN`
- `X-Robots-Tag: noindex, nofollow, noarchive` on admin routes

### Session and Role Model

`src/lib/auth.ts` sets NextAuth credentials provider and JWT strategy.

- `jwt` callback stores `role` and `userId`
- `session` callback maps token claims to `session.user`
- `requireAdminSession()` throws `Unauthorized` for non-admin contexts

## Domain Modules (`src/lib`)

- `auth/`: auth policies and password reset logic
- `contact/`: spam checks and contact rate limiting
- `content/`: home/about content composition
- `email/`: outbound email (password reset)
- `events/`: activity events + notifications
- `messages/`: contact inbox persistence
- `projects/`: project read/write repositories and public caching
- `reflections/`: reflection read/write and visibility filters
- `settings/`: site-level configuration and defaults
- `storage/`: provider switch and upload/delete/public URL operations
- `tags/`: tag derivation and project/reflection mapping
- `prisma.ts`: Prisma singleton client

## Data Flow Narratives

### Admin Login

1. User signs in via `/admin/login`.
2. NextAuth credentials handler calls `src/lib/auth.ts` authorize callback.
3. User password is validated with bcrypt against Prisma `User` record.
4. JWT session is created and then verified by middleware for admin routes.

### Public Archive Page

1. `src/app/archive/page.tsx` requests data from `src/lib/projects/public.ts`.
2. Cached wrapper calls `getPublicProjectList()` in project repository.
3. Only publicly visible projects are returned.
4. Page renders server-side with initial list for client filtering/sorting.

### Contact Submission

1. `POST /api/contact` receives payload.
2. zod schema validates shape.
3. spam guard and rate limit run through `src/lib/contact/guard.ts`.
4. message persists through `src/lib/messages/repository.ts`.
5. activity/notification is written through `src/lib/events/record.ts`.

### Media Upload

1. Admin requests presigned upload via `/api/uploads/presign`.
2. Handler verifies admin session and sanitizes upload key.
3. `src/lib/storage/index.ts` delegates by provider.
4. File uploads to local endpoint, S3/MinIO endpoint, or UploadThing endpoint.
5. Metadata is persisted in `ProjectAsset` via admin media actions.
