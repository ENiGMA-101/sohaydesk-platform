import {getCurrentUser} from "@/lib/auth";
import {compressAvatar} from "@/lib/avatar-image";
import {AvatarStorageError,getAvatarStorageConfig,uploadAvatarImage} from "@/lib/avatar-storage";
import {db} from "@/db";
import {users} from "@/db/schema";
import {eq} from "drizzle-orm";
import {serviceErrorResponse} from "@/db/errors";
export const runtime="nodejs";
export async function POST(req:Request){
  try{
    const current=await getCurrentUser();
    if(!current)return Response.json({error:"Sign in to update your profile picture."},{status:401});
    // This API only accepts a small, raw image body (no multipart or remote URL).
    const size=Number(req.headers.get("content-length"));
    if(size>256*1024)return Response.json({error:"Image upload is too large."},{status:413});
    if(!["image/webp","image/jpeg","image/png"].includes(req.headers.get("content-type")||""))return Response.json({error:"Upload a JPEG, PNG or WebP image."},{status:415});
    const storage=getAvatarStorageConfig();
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(current.id))return Response.json({error:"Invalid account."},{status:400});
    // Enforce the cap even when the request has no Content-Length header.
    const reader=req.body?.getReader();
    if(!reader)return Response.json({error:"Missing image."},{status:400});
    const chunks:Uint8Array[]=[];let count=0;
    while(true){const {done,value}=await reader.read();if(done)break;if(value){count+=value.byteLength;if(count>256*1024){await reader.cancel();return Response.json({error:"Image upload is too large."},{status:413});}chunks.push(value);}}
    let image:Buffer;
    try{image=await compressAvatar(Buffer.concat(chunks));}catch{return Response.json({error:"Could not process this image. Choose a valid JPEG, PNG or WebP."},{status:400});}
    const avatarUrl=await uploadAvatarImage(storage,current.id,image);
    await db.update(users).set({avatarUrl,updatedAt:new Date()}).where(eq(users.id,current.id));
    return Response.json({avatarUrl,bytes:image.length});
  }catch(e){
    if(e instanceof AvatarStorageError){
      // Report only sanitized diagnostic codes, not the provider response or secrets.
      console.warn("[avatar-storage]",e.code,e.upstreamStatus??"configuration");
      return Response.json({error:e.message,code:e.code},{status:503,headers:{"Cache-Control":"no-store"}});
    }
    return serviceErrorResponse(e);
  }
}
