# 08. Testing and Quality

## Test Layers

### Unit/Logic Tests (Vitest)

- command: `npm run test`
- watch mode: `npm run test:watch`
- example test file: `src/data/projects.test.ts`

### End-to-End Tests (Playwright)

- config file: `playwright.config.ts`
- command: `npm run test:e2e`
- headed mode: `npm run test:e2e:headed`

Current E2E coverage includes:

- admin login flow
- public page smoke checks
- contact form to inbox path
- project CRUD and visibility behavior

## Static Analysis and Formatting

- lint: `npm run lint`
- lint fix: `npm run lint:fix`
- type-check: `npm run type-check`
- prettier check: `npm run format:check`
- prettier write: `npm run format`
- all-in check: `npm run check`

## Build Validation

- production build: `npm run build`
- runtime start: `npm run start`

## CI Recommendation

Suggested pipeline sequence:

1. install dependencies
2. generate Prisma client
3. type-check
4. lint
5. unit tests
6. e2e tests (if environment available)
7. build

## Quality Risks to Watch

- ensure admin-only paths are not exposed by route changes
- ensure visibility filtering never leaks draft/private project content
- keep auth and contact anti-abuse tests updated when thresholds change
- validate upload behavior for all storage providers used in your environments
