import {getCurrentUser} from "@/lib/auth";
import {compressAvatar} from "@/lib/avatar-image";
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
    const origin=process.env.SUPABASE_URL?.trim().replace(/\/+$/,"");
    const secret=process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const bucket=process.env.SUPABASE_AVATAR_BUCKET?.trim()||"avatars";
    if(!origin||!secret||!/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(origin)||!/^[-_a-zA-Z0-9]+$/.test(bucket))return Response.json({error:"Profile-picture storage is not configured. Ask the administrator to set up Supabase Storage."},{status:503});
    if(!/^[-a-f0-9]{36}$/i.test(current.id))return Response.json({error:"Invalid account."},{status:400});
    // Enforce the cap even when the request has no Content-Length header.
    const reader=req.body?.getReader();
    if(!reader)return Response.json({error:"Missing image."},{status:400});
    const chunks:Uint8Array[]=[];let count=0;
    while(true){const {done,value}=await reader.read();if(done)break;if(value){count+=value.byteLength;if(count>256*1024){await reader.cancel();return Response.json({error:"Image upload is too large."},{status:413});}chunks.push(value);}}
    let image:Buffer;
    try{image=await compressAvatar(Buffer.concat(chunks));}catch{return Response.json({error:"Could not process this image. Choose a valid JPEG, PNG or WebP."},{status:400});}
    const path=current.id+"/avatar.webp";
    let response:Response;
    try{response=await fetch(origin+"/storage/v1/object/"+bucket+"/"+path,{method:"POST",headers:{Authorization:"Bearer "+secret,apikey:secret,"Content-Type":"image/webp","x-upsert":"true","Cache-Control":"max-age=300"},body:new Uint8Array(image),signal:AbortSignal.timeout(15000)});}catch{return Response.json({error:"Profile-picture storage is unavailable. Retry later."},{status:503});}
    if(!response.ok)return Response.json({error:"Profile-picture storage rejected the upload. Check the bucket, service key and permissions."},{status:503});
    const avatarUrl=origin+"/storage/v1/object/public/"+bucket+"/"+path+"?v="+Date.now();
    await db.update(users).set({avatarUrl,updatedAt:new Date()}).where(eq(users.id,current.id));
    return Response.json({avatarUrl,bytes:image.length});
  }catch(e){return serviceErrorResponse(e);}
}
