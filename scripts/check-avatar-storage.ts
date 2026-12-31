import assert from "node:assert/strict";
import sharp from "sharp";
import { compressAvatar, MAX_AVATAR_BYTES } from "../src/lib/avatar-image";
import { AvatarStorageError, avatarStorageHeaders, checkAvatarBucket, classifyStorageResponse, createMissingAvatarBucket, getAvatarStorageConfig, uploadAvatarImage } from "../src/lib/avatar-storage";

const base = {SUPABASE_URL:"https://example.supabase.co",SUPABASE_AVATAR_BUCKET:"avatars"};
const modern=getAvatarStorageConfig({...base,SUPABASE_SECRET_KEY:"sb_secret_test_placeholder"});
const jwt=(role:string)=>["header",Buffer.from(JSON.stringify({role})).toString("base64url"),"signature"].join(".");
const legacy=getAvatarStorageConfig({...base,SUPABASE_SERVICE_ROLE_KEY:jwt("service_role")});
const code=(name:string)=>(e:unknown)=>e instanceof AvatarStorageError && e.code===name;
const json=(body:object,status=200)=>Response.json(body,{status});
const goodBucket={public:true,allowed_mime_types:["image/webp"],file_size_limit:MAX_AVATAR_BYTES};
const one=(response:Response):typeof fetch=>async()=>response;
async function main(){
  assert.equal(avatarStorageHeaders(modern).get("apikey"),modern.key);
  assert.equal(avatarStorageHeaders(modern).get("authorization"),null);
  assert.equal(avatarStorageHeaders(legacy).get("authorization"),"Bearer "+legacy.key);
  assert.throws(()=>getAvatarStorageConfig({...base,SUPABASE_SERVICE_ROLE_KEY:jwt("anon")}),code("avatar_storage_auth"));
  assert.throws(()=>getAvatarStorageConfig({...base,SUPABASE_SECRET_KEY:"sb_publishable_test"}),code("avatar_storage_auth"));
  assert.throws(()=>getAvatarStorageConfig({...base,SUPABASE_URL:"https://example.supabase.co/rest/v1",SUPABASE_SECRET_KEY:modern.key}),code("avatar_storage_config"));
  const errors:[object,number,string][]=[
    [{code:"NoSuchBucket",message:"Bucket missing"},404,"avatar_bucket_missing"],
    [{statusCode:"404",error:"Bucket not found",message:"Bucket not found"},400,"avatar_bucket_missing"],
    [{code:"InvalidJWT"},401,"avatar_storage_auth"],
    [{message:"new row violates row-level security policy"},403,"avatar_storage_permission"],
    [{code:"InvalidMimeType"},400,"avatar_bucket_mime"],
    [{code:"EntityTooLarge"},413,"avatar_bucket_limit"],
    [{message:"rate limit"},429,"avatar_storage_unavailable"]
  ];
  for(const [body,status,expected] of errors)assert.equal((await classifyStorageResponse(json(body,status))).code,expected);
  await checkAvatarBucket(modern,one(json(goodBucket)));
  await assert.rejects(checkAvatarBucket(modern,one(json({...goodBucket,public:false}))),code("avatar_bucket_private"));
  await assert.rejects(checkAvatarBucket(modern,one(json({...goodBucket,allowed_mime_types:["image/jpeg"]}))),code("avatar_bucket_mime"));
  await assert.rejects(checkAvatarBucket(modern,one(json({...goodBucket,file_size_limit:60000}))),code("avatar_bucket_limit"));
  let createdCalls=0;
  const createFetcher:typeof fetch=async(url,init)=>{
    createdCalls++;
    if(createdCalls===1)return json({code:"NoSuchBucket"},404);
    if(createdCalls===2){
      assert.equal(init?.method,"POST");assert.match(String(url),/\/storage\/v1\/bucket$/);
      assert.deepEqual(JSON.parse(String(init?.body)),{id:"avatars",name:"avatars",public:true,allowed_mime_types:["image/webp"],file_size_limit:MAX_AVATAR_BYTES});
      return json({name:"avatars"});
    }
    return json(goodBucket);
  };
  await createMissingAvatarBucket(modern,createFetcher);assert.equal(createdCalls,3);
  let privateCalls=0;
  await assert.rejects(createMissingAvatarBucket(modern,async()=>{privateCalls++;return json({...goodBucket,public:false});}),code("avatar_bucket_private"));
  assert.equal(privateCalls,1);
  const original=await sharp({create:{width:500,height:500,channels:3,background:"#123456"}}).png().toBuffer();
  const image=await compressAvatar(original);
  assert(image.length<=MAX_AVATAR_BYTES);
  const metadata=await sharp(image).metadata();assert.equal(metadata.format,"webp");
  let uploads=0;
  const id="12345678-1234-1234-1234-123456789abc";
  const uploaded=await uploadAvatarImage(modern,id,image,async(url,init)=>{
    uploads++;
    assert.equal(init?.redirect,"error");
    if(uploads===1)return json(goodBucket);
    assert.equal(init?.method,"POST");assert.match(String(url),new RegExp("avatars/"+id+"/avatar.webp$"));
    const headers=new Headers(init?.headers);assert.equal(headers.get("content-type"),"image/webp");assert.equal(headers.get("x-upsert"),"true");
    assert.equal(headers.get("authorization"),null);
    assert.equal((init?.body as Uint8Array).byteLength,image.length);
    return json({Key:"avatars/"+id+"/avatar.webp"});
  });
  assert.match(uploaded,new RegExp("avatars/"+id+"/avatar.webp\\?v="));
  assert.equal(uploads,2);
  await assert.rejects(uploadAvatarImage(modern,id,image,async()=>json({code:"NoSuchBucket"},404)),code("avatar_bucket_missing"));
  console.log("Avatar Storage tests passed: credential formats, error classification, public-bucket safety, setup, compression and upload request.");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
