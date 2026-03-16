# 01. System Overview

## Purpose

REDLOODLE is a documentation-first portfolio and CMS platform built with Next.js App Router, Prisma, and PostgreSQL.

It provides:

- Public portfolio pages for visitors
- Protected admin CMS for content operations
- DB-backed persistence for projects, reflections, settings, messages, activity, and notifications
- Pluggable media storage across local filesystem, S3/MinIO, and UploadThing

## High-Level Product Domains

- Public web: `/home`, `/archive`, `/tags`, `/reflections`, `/about`, `/contact`
- Admin web: `/admin/*` (protected by middleware and session role checks)
- API surface: `/api/*` route handlers for auth, content, messaging, media, and health
- Data layer: Prisma repositories and domain services under `src/lib/*`

## Core Capabilities

- Credentials-based admin authentication
- Password reset flow with verification code, cooldowns, and anti-abuse checks
- Full project CRUD and visibility lifecycle (`PUBLIC`, `DRAFT`, `PRIVATE`)
- Slug-based public project pages with metadata and structured data
- Reflections authoring and visibility control
- Contact inbox with anti-spam and rate-limiting
- Activity event logging and admin notification center
- Configurable storage provider for media uploads

## Runtime Topology

```mermaid
flowchart LR
  U[User Browser] --> N[Next.js App]
  A[Admin Browser] --> N
  N --> P[(PostgreSQL)]
  N --> S[(Storage Provider)]
  N --> E[SMTP Provider]

  subgraph Storage Provider
    L[Local public/uploads]
    M[MinIO or S3]
    UTH[UploadThing]
  end
```

## Request Paths (at a glance)

1. Public page request reaches a server component in `src/app/*`.
2. The page reads data through `src/lib/*` repository/service modules.
3. Repositories call Prisma against PostgreSQL.
4. Rendered HTML is returned to client.

For write operations:

1. Admin or public form posts to `src/app/api/*` route handler.
2. Handler validates payload and authorization.
3. Handler calls repository/service modules under `src/lib/*`.
4. Data changes are written to PostgreSQL, and optionally activity/notification events are recorded.

## Non-Goals (Current System)

- Multi-tenant isolation
- Public user accounts
- Distributed job queue/event bus
- Full observability stack (tracing/metrics dashboard)
