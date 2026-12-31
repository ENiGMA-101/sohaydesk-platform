import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
import { AvatarStorageError, checkAvatarBucket, createMissingAvatarBucket, getAvatarStorageConfig } from "../src/lib/avatar-storage";

async function main() {
  try {
    const config = getAvatarStorageConfig();
    if (process.argv.includes("--create")) {
      if (config.bucket !== "avatars" && !process.argv.includes("--confirm-custom-bucket")) {
        console.error("Refusing to create a custom public bucket without --confirm-custom-bucket. Use the dedicated avatars bucket.");
        process.exitCode=1;
        return;
      }
      await createMissingAvatarBucket(config);
    } else {
      await checkAvatarBucket(config);
    }
    console.log("Avatar Storage ready: dedicated public bucket, WebP allowed, 60 KiB image cap supported.");
  } catch (error) {
    if(error instanceof AvatarStorageError)console.error(error.code+": "+error.message);
    else console.error("Avatar Storage check failed. Verify the server configuration.");
    process.exitCode=1;
  }
}
void main();
