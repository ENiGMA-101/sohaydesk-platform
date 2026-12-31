# SohayDesk — profile photo upload fix

The old upload endpoint treated every unsuccessful Supabase request as the same generic error. The screenshot shows the server reached Supabase after image compression, but it does not identify which upstream error occurred. This patch supplies specific messages, supports both modern and legacy server credentials, and checks the bucket before accepting an upload.

## Apply the patch

Extract the ZIP into the root of your existing SohayDesk repository. It replaces only `src/app/api/users/avatar/route.ts` and adds the storage helper, setup script, tests and this guide. Keep your existing `.env` and all other source changes. No database schema change is required; profiles, tasks, posts and other data are unaffected.

### 1. Configure the same Supabase project

In Supabase, use the project URL from its Connect/API settings and a server-only secret key from **Project Settings → API Keys**. A modern secret key normally starts with `sb_secret_`. A legacy `service_role` JWT is also supported. Do not use the publishable/anon API key, the PostgreSQL password, your SohayDesk JWT secret, or a client session token.

Use the following environment variables in your actual hosting runtime (for example, Vercel Project → Settings → Environment Variables) and locally in `.env.local` if running the setup script.

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SB_SECRET_KEY
SUPABASE_AVATAR_BUCKET=avatars
```

Or, for the existing legacy setup, use `SUPABASE_SERVICE_ROLE_KEY` instead of `SUPABASE_SECRET_KEY`. The modern setting takes precedence when both are supplied; remove stale duplicate values. If you already placed a modern secret in `SUPABASE_SERVICE_ROLE_KEY`, the patch also accepts it.

**Never share, screenshot, commit, or put the secret in NEXT_PUBLIC_* variables.** It bypasses Storage RLS, so the application uses it only in the authenticated backend. The server limits each upload to the signed-in user's own object path. Public read access for avatars does not require anonymous insert/update policies.

### 2. Prepare Storage

Open Supabase → Storage and create a **dedicated bucket** with:

| Setting | Value |
| --- | --- |
| Bucket name | `avatars` (exact spelling, or match your configured bucket name) |
| Public bucket | ON (intended for publicly displayed profile pictures) |
| File size limit | 100 KB or at least 61,440 bytes |
| MIME types | `image/webp` |

SohayDesk itself still re-encodes and caps every stored picture at **60 KiB (61,440 bytes)** and a maximum of **256 × 256**. The 100 KB bucket limit avoids confusion between decimal KB and binary KiB. PNG and JPEG files are accepted by the application, then converted into WebP before upload.

If you already have an unrelated private bucket, do not make it public. Use a new dedicated public avatar bucket instead. The patch won't automatically alter or publish a private bucket.

### 3. Verify or create the bucket using the setup command

Run in the project root, in a trusted server or terminal with the same Storage credentials available:

```bash
npm ci
node --import tsx scripts/setup-avatar-storage.ts
```

This is read-only. It checks the project credentials, bucket visibility, MIME types and size limit without uploading a profile picture.

If the dedicated `avatars` bucket does not exist, the following explicit command creates it:

```bash
node --import tsx scripts/setup-avatar-storage.ts --create
```

The command creates only a missing dedicated bucket with public read access, WebP MIME and 61,440-byte cap. It does not alter existing buckets, policies, users or database records. If the bucket already exists but has different settings, the script explains the mismatch. For a different, intentional public bucket name, `--confirm-custom-bucket` is additionally required.

### 4. Test and deploy

```bash
node --import tsx scripts/check-avatar-storage.ts
npm run typecheck
npm run build
```

Push the patch files to your repository, configure the same environment variables on the hosting service, and redeploy. Then sign in → My Profile → Change photo. Choose a JPEG, PNG or WebP under 10 MB. Successful upload replaces the existing object for that account and saves only its URL in PostgreSQL.

If it still fails, copy the new **error text** from the website or the sanitized `[avatar-storage]` diagnostic code from Vercel/server logs. Do not send screenshots or logs containing your actual secret keys.

| New diagnostic code | Meaning |
| --- | --- |
| avatar_storage_config | Missing/invalid project URL, bucket name or key |
| avatar_storage_auth | Wrong key type, invalid/revoked key or mismatched project |
| avatar_storage_permission | Storage access denied |
| avatar_bucket_missing | The configured bucket does not exist or cannot be located |
| avatar_bucket_private | Dedicated avatar bucket must allow public reads |
| avatar_bucket_mime | WebP file type is not allowed |
| avatar_bucket_limit | File size configuration is too small |
| avatar_storage_unavailable | Network, rate limit or upstream service problem |
| avatar_storage_rejected | Another upstream response; inspect Storage logs |

### Verification and limitations

- The preceding screenshot cannot reveal the live Supabase response code. This patch is tested with controlled HTTP responses for missing buckets, credentials, failed permissions, MIME/size restrictions, setup and successful storage requests, including modern API key headers. It does not claim a successful upload to the live project.
- Your actual hosting configuration and Supabase account remain under your control. No credentials were accessed, no live bucket was created, and no live database was altered.
- Supabase documentation: [API key types](https://supabase.com/docs/guides/getting-started/api-keys), [Storage error codes](https://supabase.com/docs/guides/storage/debugging/error-codes), [bucket restrictions](https://supabase.com/docs/guides/storage/buckets/creating-buckets), [standard uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads).
