# REDLOODLE Documentation

This folder contains the full technical documentation for the REDLOODLE system.

## Document Index

1. [System Overview](./01-system-overview.md)
2. [Internal Architecture](./02-internal-architecture.md)
3. [Data Model](./03-data-model.md)
4. [API Map](./04-api-map.md)
5. [Auth and Security](./05-auth-and-security.md)
6. [Storage and Media](./06-storage-and-media.md)
7. [Deployment](./07-deployment.md)
8. [Testing and Quality](./08-testing-and-quality.md)
9. [Operations Runbook](./09-operations-runbook.md)

## Intended Audience

- Maintainers and contributors
- DevOps and deployment operators
- Anyone onboarding to architecture, code flow, and runtime behavior

## Source of Truth

These docs are based on the current code in:

- `src/app/*` for routes and API handlers
- `src/lib/*` for business logic and shared services
- `prisma/schema.prisma` for persistence schema
- `docker-compose.yml`, `docker-compose.prod.yml`, `Dockerfile`, and `Caddyfile` for runtime topology

When implementation changes, update the relevant docs page in this folder.
