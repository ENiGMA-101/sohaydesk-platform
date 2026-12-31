import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth";
import { pool } from "@/db";
import { encryptIdentity, MAX_IDENTITY_UPLOAD } from "@/lib/identity-proof";
import { accessFailure, accessTransaction, AccessError, accountAccess, audit, ensureAccessSchema, expireProofs, lockedUser, lockAccessWorkflow, privateHeaders } from "@/lib/access-db";
import { isCommunityRole, requiresUniversityCard } from "@/lib/roles";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const user=await getCurrentUser();if(!user)throw new AccessError("Sign in first.",401);
  await ensureAccessSchema();await expireProofs();
  const access=await accessTransaction(async c=>accountAccess(c,user.id,user.role));
  const result=await pool.query(`SELECT id,requested_role,identity_type,organization,department,status,created_at,expires_at,reviewed_at,review_note FROM public.role_requests WHERE user_id=$1 ORDER BY created_at DESC LIMIT 25`,[user.id]);
  const profile=await pool.query(`SELECT avatar_url,headline,bio,location,university,department,EXISTS(SELECT 1 FROM user_skills WHERE user_id=$1) AS has_skills FROM users WHERE id=$1`,[user.id]);
  return Response.json({access,role:user.role,requests:result.rows,profile:profile.rows[0]},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
export async function POST(req:Request){
 try{
  const user=await getCurrentUser();if(!user)throw new AccessError("Sign in first.",401);
  if(!isCommunityRole(user.role))throw new AccessError("Staff appointments must be managed by a higher administrator.",403);
  if(Number(req.headers.get("content-length"))>MAX_IDENTITY_UPLOAD+32*1024)throw new AccessError("Upload must be under 4 MB.",413);
  await ensureAccessSchema();await expireProofs();
  // Reject duplicates before spending CPU on compression, then recheck inside the transaction.
  if((await pool.query("SELECT 1 FROM role_requests WHERE user_id=$1 AND status='pending'",[user.id])).rowCount)throw new AccessError("You already have a pending application.",409);
  // Enforce a bounded multipart body even without Content-Length.
  const reader=req.body?.getReader();if(!reader)throw new AccessError("Missing identity upload.");
  const parts:Uint8Array[]=[];let total=0;
  for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_IDENTITY_UPLOAD+32*1024){await reader.cancel();throw new AccessError("Upload must be under 4 MB.",413);}parts.push(value);}
  let form:FormData;
  try{form=await new Response(Buffer.concat(parts),{headers:{"Content-Type":req.headers.get("content-type")??""}}).formData();}catch{throw new AccessError("Invalid multipart identity upload.");}
  const role=form.get("role"),kind=form.get("identityType"),organization=String(form.get("organization")??"").trim(),department=String(form.get("department")??"").trim(),file=form.get("proof");
  if(!isCommunityRole(role)||!["university_id","job_id"].includes(String(kind))||organization.length<2||organization.length>160||department.length>120||form.get("consent")!=="yes"||!(file instanceof Blob))throw new AccessError("Complete the role, institution, card and consent fields.");
  if(requiresUniversityCard(role)&&kind!=="university_id")throw new AccessError("Student and alumni applications require a university ID card.");
  const id=randomUUID();let proof:Buffer;
  try{proof=await encryptIdentity(file,id,user.id);}catch(e){throw new AccessError(e instanceof Error?e.message:"Unable to read card.");}
  await accessTransaction(async c=>{
   await lockAccessWorkflow(c);const current=await lockedUser(c,user.id);
   if(!isCommunityRole(current.role))throw new AccessError("Your access changed. Refresh this page.",403);
   await accountAccess(c,user.id,current.role);
   if((await c.query("SELECT 1 FROM role_requests WHERE user_id=$1 AND status='pending'",[user.id])).rowCount)throw new AccessError("You already have a pending application.",409);
   await c.query("INSERT INTO role_requests(id,user_id,requested_role,identity_type,organization,department,proof) VALUES($1,$2,$3,$4,$5,$6,$7)",[id,user.id,role,kind,organization,department||null,proof]);
   await audit(c,user.id,"role_request_submitted",{requestId:id,requestedRole:role});
  });
  return Response.json({ok:true},{status:201,headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
export async function DELETE(){
 try{
  const user=await getCurrentUser();if(!user)throw new AccessError("Sign in first.",401);
  await ensureAccessSchema();await accessTransaction(async c=>{
   await lockAccessWorkflow(c);
   const result=await c.query("UPDATE role_requests SET status='cancelled',proof=NULL,reviewed_at=now() WHERE user_id=$1 AND status='pending' RETURNING id",[user.id]);
   if(!result.rowCount)throw new AccessError("No pending request.",404);
   await audit(c,user.id,"role_request_cancelled",{requestId:result.rows[0].id});
  });
  return Response.json({ok:true},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
