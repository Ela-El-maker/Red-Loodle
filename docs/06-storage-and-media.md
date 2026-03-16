# 06. Storage and Media

## Storage Abstraction

Storage is selected by provider logic in `src/lib/storage/provider.ts` and executed through `src/lib/storage/index.ts`.

Supported providers:

- `local`
- `s3`
- `minio` (handled by S3-compatible branch)
- `uploadthing`

Provider selection strategy:

1. If `STORAGE_PROVIDER` is set and valid, use it.
2. Else if UploadThing credentials exist, use `uploadthing`.
3. Else if S3 credentials exist, use `s3`.
4. Else fall back to `local`.

## Provider Implementations

- `src/lib/storage/local.ts`
  - stores files under `public/uploads`
  - serves files via `/uploads/<key>`
- `src/lib/storage/s3.ts`
  - presigned URL + delete + public URL generation
  - supports custom endpoint and path-style config for MinIO
- `src/lib/storage/uploadthing.ts`
  - UploadThing-compatible upload and public URL operations

## Upload Flow

1. Admin calls `POST /api/uploads/presign` with filename/contentType and optional `projectId`.
2. Endpoint validates admin session and payload with zod.
3. Filename/kind is sanitized.
4. Deterministic object key is generated.
5. Provider-specific upload URL and public URL are returned.
6. Client uploads binary using `PUT` or provider-specific method.
7. Asset metadata is persisted to `ProjectAsset` from admin actions.

## Key Conventions

- Project uploads: `projects/<projectId>/<timestamp>-<uuid>-<filename>`
- Settings uploads: `settings/<kind>/<timestamp>-<uuid>-<filename>`
- Public URL is derived by provider and stored on asset records

## Deletion Flow

`deleteObjectByKey()` in `src/lib/storage/index.ts` delegates delete operation to the active provider implementation.

## Operational Notes

- In local mode, uploaded files are filesystem artifacts and should not be committed.
- In S3/MinIO mode, ensure bucket policy and CORS allow intended upload/read paths.
- In UploadThing mode, verify token and app configuration per environment.
