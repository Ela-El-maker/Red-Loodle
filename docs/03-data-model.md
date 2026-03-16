# 03. Data Model

## Prisma Overview

Schema file: `prisma/schema.prisma`
Database: PostgreSQL
ORM: Prisma Client

## Core Enums

- `UserRole`: `ADMIN`, `EDITOR`
- `ProjectStatus`: `IDEA`, `PLANNING`, `ACTIVE`, `COMPLETED`, `PAUSED`, `ARCHIVED`
- `ProjectCategory`: `DESIGN`, `CODE`, `WRITING`, `RESEARCH`, `EXPERIMENT`
- `ProjectVisibility`: `PUBLIC`, `DRAFT`, `PRIVATE`
- `ReflectionTagType`: `PROJECT`, `CATEGORY`, `TOPIC`
- `ReflectionVisibility`: `PUBLIC`, `PRIVATE`
- `ContactMessageStatus`: `UNREAD`, `READ`
- `ActivityEventType`: `PROJECT`, `REFLECTION`, `MESSAGE`, `SETTINGS`, `MEDIA`, `AUTH`, `SYSTEM`
- `AdminNotificationType`: `PROJECT`, `REFLECTION`, `MESSAGE`, `SETTINGS`, `MEDIA`, `SYSTEM`
- `AdminNotificationStatus`: `UNREAD`, `READ`

## Primary Models

### User

Stores admin/editor identities and credentials.

Key fields:

- `id`, `email`, `passwordHash`, `name`, `role`
- relation anchors for created/updated content and uploads

### Project

Top-level project summary and lifecycle state.

Key fields:

- `slug` (unique public identity)
- `title`, `summary`, `status`, `category`, `visibility`
- `tools` array used for tag derivation
- optional links (`liveUrl`, `repoUrl`, `caseStudyUrl`)

Relations:

- one-to-one `ProjectContent`
- one-to-many `ProjectAsset`

### ProjectContent

Project long-form JSON content document.

### ProjectAsset

References uploaded media assets and their storage key/public URL.

### Reflection

Journal entries with visibility and tag metadata.

### SiteSettings, HomePageContent, AboutPageContent

Singleton-like content/settings documents for public pages and admin profile settings.

### ContactMessage and ContactRateLimit

- `ContactMessage`: inbound contact form records
- `ContactRateLimit`: anti-abuse counters and block windows keyed by fingerprint

### PasswordResetCode

Stores hash-based one-time verification codes with expiration and attempt tracking.

### ActivityEvent and AdminNotification

Administrative observability tables:

- event log (`ActivityEvent`)
- notification inbox (`AdminNotification`)

## Relationship Summary

```mermaid
erDiagram
  User ||--o{ Project : creates
  User ||--o{ Project : updates
  Project ||--|| ProjectContent : has
  Project ||--o{ ProjectAsset : has
  User ||--o{ ProjectAsset : uploads
  User ||--o{ Reflection : creates
  User ||--o{ Reflection : updates
  User ||--o{ PasswordResetCode : owns
```

## Indexing Highlights

- Visibility and status indexes on projects support public/admin filtering.
- Date and status indexes on reflections/messages support admin dashboards.
- Type/date indexes on activity and notifications support feed queries.
- Fingerprint uniqueness/indexes on rate limits support abuse control checks.

## Lifecycle Rules

- Public pages only show records intended for public visibility.
- Admin routes can manage all visibility states.
- Password reset tokens are one-time and expire.
- Contact throttling escalates to temporary block windows.
