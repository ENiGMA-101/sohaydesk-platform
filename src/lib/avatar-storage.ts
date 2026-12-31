// Server-side Supabase avatar storage. Do not import this module from a client component.
import { MAX_AVATAR_BYTES } from "./avatar-image";

type AvatarStorageCode =
  | "avatar_storage_config" | "avatar_storage_auth" | "avatar_storage_permission"
  | "avatar_bucket_missing" | "avatar_bucket_private" | "avatar_bucket_mime"
  | "avatar_bucket_limit" | "avatar_storage_conflict" | "avatar_storage_unavailable"
  | "avatar_storage_rejected";

export class AvatarStorageError extends Error {
  constructor(public readonly code: AvatarStorageCode, message: string, public readonly upstreamStatus?: number) {
    super(message);
    this.name = "AvatarStorageError";
  }
}

export type AvatarStorageConfig = { origin: string; bucket: string; key: string; legacyJWT: boolean };
type Fetcher = typeof fetch;

export function getAvatarStorageConfig(env: Record<string, string | undefined> = process.env): AvatarStorageConfig {
  const rawUrl = env.SUPABASE_URL?.trim() || env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = env.SUPABASE_SECRET_KEY?.trim() || env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = env.SUPABASE_AVATAR_BUCKET?.trim() || "avatars";
  let origin: string;
  try {
    if (!rawUrl) throw new Error("missing_url");
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) throw new Error("invalid_url");
    origin = parsed.origin;
  } catch {
    throw new AvatarStorageError("avatar_storage_config", "Storage URL is missing or invalid. Set SUPABASE_URL to your project's HTTPS base URL.");
  }
  if (!/^[A-Za-z0-9_-]+$/.test(bucket)) throw new AvatarStorageError("avatar_storage_config", "Invalid SUPABASE_AVATAR_BUCKET name.");
  if (!key) throw new AvatarStorageError("avatar_storage_config", "Storage credentials are missing. The administrator must set SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY.");
  // Modern API keys are opaque, not JWTs. Legacy JWTs must identify service_role.
  if (key.startsWith("sb_secret_") && key.length > "sb_secret_".length) return {origin,bucket,key,legacyJWT:false};
  try {
    const pieces = key.split(".");
    if (pieces.length !== 3 || pieces.some(p=>!p)) throw new Error("invalid_key");
    const payload = JSON.parse(Buffer.from(pieces[1], "base64url").toString("utf8"));
    if (payload.role !== "service_role") throw new Error("wrong_role");
    // The upstream API verifies the JWT signature and validity on every request.
    return {origin,bucket,key,legacyJWT:true};
  } catch {
    throw new AvatarStorageError("avatar_storage_auth", "Storage needs a server-only sb_secret_ key or legacy service_role key. Do not use an anon or publishable key.");
  }
}

export function avatarStorageHeaders(config: AvatarStorageConfig, extra: Record<string,string> = {}): Headers {
  const headers = new Headers(extra);
  headers.set("apikey", config.key);
  // A legacy service-role token is a JWT; the new sb_secret_ key is not.
  if (config.legacyJWT) headers.set("Authorization", "Bearer " + config.key);
  return headers;
}

async function storageRequest(config: AvatarStorageConfig, apiPath: string, init: RequestInit, fetcher: Fetcher): Promise<Response> {
  try {
    return await fetcher(config.origin + "/storage/v1" + apiPath, {
      ...init, redirect:"error", cache:"no-store", signal:AbortSignal.timeout(15000)
    });
  } catch {
    throw new AvatarStorageError("avatar_storage_unavailable", "Supabase Storage could not be reached. Check the project URL and hosting connection, then retry.");
  }
}

// Recognize modern and legacy Supabase error formats. Never expose upstream bodies,
// filenames, signed URLs, headers or credentials in application errors or logs.
export async function classifyStorageResponse(response: Response): Promise<AvatarStorageError> {
  const httpStatus = response.status;
  let body: Record<string,unknown> = {};
  try { const value: unknown = await response.json(); if (value && typeof value === "object") body = value as Record<string,unknown>; } catch { /* non-JSON gateway error */ }
  const statusNumber = Number(body.statusCode);
  const status = Number.isInteger(statusNumber) && statusNumber >= 400 && statusNumber <= 599 ? statusNumber : httpStatus;
  const description = [body.code,body.error,body.message].filter(v=>typeof v==="string").join(" ").toLowerCase();
  if (/invalidjwt|invalid jwt|invalid api key|invalidapikey|unauthorized|no api key|jwt expired|missing api key/.test(description) || status === 401)
    return new AvatarStorageError("avatar_storage_auth", "Supabase rejected the API key. Check the server-only secret/service_role key and make sure it belongs to the same Supabase project as SUPABASE_URL.",status);
  if (/nosuchbucket|bucket[_ ]not[_ ]found|bucket does not exist/.test(description))
    return new AvatarStorageError("avatar_bucket_missing", "Avatar storage bucket was not found. Create the dedicated avatars bucket (or the configured bucket name) in Supabase Storage.",status);
  if (/invalidmimetype|mime type|mimetype|unsupported media|invalid content type/.test(description) || status === 415)
    return new AvatarStorageError("avatar_bucket_mime", "The avatar bucket does not allow WebP images. Allow image/webp in its MIME-type restrictions.",status);
  if (/entitytoolarge|file[_ ]size|payload too large|size limit|file too large|maximum allowed size/.test(description) || status === 413)
    return new AvatarStorageError("avatar_bucket_limit", "The Storage size limit rejected this photo. Set the avatar bucket limit to at least 61440 bytes (for example 100 KB).",status);
  if (status === 403 || /accessdenied|row.level.security|permission denied|forbidden/.test(description))
    return new AvatarStorageError("avatar_storage_permission", "Supabase denied Storage access. Use a valid server-only secret/service_role key from this project; do not enable public write access.",status);
  if (status === 429 || status >= 500)
    return new AvatarStorageError("avatar_storage_unavailable", "Supabase Storage is temporarily unavailable or rate-limited. Retry later and check the project status.",status);
  if (status === 409 || /keyalreadyexists|bucketalreadyexists/.test(description))
    return new AvatarStorageError("avatar_storage_conflict", "Storage reported a conflicting object or bucket. Retry and check the bucket configuration.",status);
  return new AvatarStorageError("avatar_storage_rejected", "Supabase rejected the Storage request (HTTP " + httpStatus + "). Ask the administrator to check Storage logs and the avatar bucket configuration.",httpStatus);
}

export async function checkAvatarBucket(config: AvatarStorageConfig, fetcher: Fetcher = fetch): Promise<void> {
  const response = await storageRequest(config,"/bucket/"+encodeURIComponent(config.bucket),{
    method:"GET", headers:avatarStorageHeaders(config)
  },fetcher);
  if (!response.ok) throw await classifyStorageResponse(response);
  let bucket: {public?:unknown; allowed_mime_types?:unknown; file_size_limit?:unknown};
  try { bucket = await response.json(); if(!bucket || typeof bucket!=="object") throw Error("invalid_bucket"); }
  catch { throw new AvatarStorageError("avatar_storage_rejected","Supabase did not return valid bucket information. Check SUPABASE_URL."); }
  // Public avatars must be stored in a dedicated public bucket. Never automatically
  // expose a private existing bucket or loosen another bucket's restrictions.
  if (bucket.public !== true) throw new AvatarStorageError("avatar_bucket_private","The avatar bucket is private. Create a dedicated public avatars bucket for profile pictures; do not make unrelated private files public.");
  if (Array.isArray(bucket.allowed_mime_types) && bucket.allowed_mime_types.length > 0 &&
      !bucket.allowed_mime_types.some(type => typeof type === "string" && ["image/webp","image/*","*/*"].includes(type.toLowerCase().trim())))
    throw new AvatarStorageError("avatar_bucket_mime","The avatar bucket must allow image/webp.");
  if (bucket.file_size_limit != null && Number.isFinite(Number(bucket.file_size_limit)) && Number(bucket.file_size_limit) < MAX_AVATAR_BYTES)
    throw new AvatarStorageError("avatar_bucket_limit","Set the avatar bucket's file limit to at least 61440 bytes (100 KB is fine). SohayDesk still caps the stored image at 60 KiB.");
}

// Only the explicit setup CLI calls this. A user upload never creates or modifies
// a Storage bucket, and an existing bucket is never changed by this function.
export async function createMissingAvatarBucket(config: AvatarStorageConfig, fetcher: Fetcher = fetch): Promise<void> {
  try { await checkAvatarBucket(config,fetcher); return; }
  catch (error) { if (!(error instanceof AvatarStorageError) || error.code !== "avatar_bucket_missing") throw error; }
  const response = await storageRequest(config,"/bucket",{
    method:"POST",headers:avatarStorageHeaders(config,{"Content-Type":"application/json"}),
    body:JSON.stringify({id:config.bucket,name:config.bucket,public:true,allowed_mime_types:["image/webp"],file_size_limit:MAX_AVATAR_BYTES})
  },fetcher);
  if (!response.ok) {
    const error=await classifyStorageResponse(response);
    if(error.code!=="avatar_storage_conflict")throw error;
  }
  await checkAvatarBucket(config,fetcher);
}

export async function uploadAvatarImage(config: AvatarStorageConfig, userId: string, image: Buffer, fetcher: Fetcher = fetch): Promise<string> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) throw new Error("invalid_account_id");
  if (image.length === 0 || image.length > MAX_AVATAR_BYTES) throw new Error("invalid_compressed_avatar");
  await checkAvatarBucket(config,fetcher);
  const path=encodeURIComponent(config.bucket)+"/"+encodeURIComponent(userId)+"/avatar.webp";
  const response=await storageRequest(config,"/object/"+path,{
    method:"POST",
    headers:avatarStorageHeaders(config,{"Content-Type":"image/webp","x-upsert":"true","Cache-Control":"max-age=300"}),
    body:new Uint8Array(image),
  },fetcher);
  if(!response.ok)throw await classifyStorageResponse(response);
  return config.origin+"/storage/v1/object/public/"+path+"?v="+Date.now();
}
