import {getCurrentUser} from "@/lib/auth";
import {pool} from "@/db";
import {accessFailure,accessTransaction,AccessError,accountAccess,audit,ensureAccessSchema,lockedUser,lockAccessWorkflow,notifyMember,privateHeaders,uuidPattern} from "@/lib/access-db";
import {canAssignRoles,canAssignTarget, isCommunityRole,roleLabel} from "@/lib/roles";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 try{
  const user=await getCurrentUser();if(!user||!canAssignRoles(user.role))throw new AccessError("Administrator or super moderator required.",403);
  await ensureAccessSchema();
  const search=(new URL(req.url).searchParams.get("q")??"").trim().slice(0,100);
  const result=await pool.query(`SELECT u.id,u.full_name,u.email,u.role,a.verified_at,a.verified_role FROM users u LEFT JOIN account_access a ON a.user_id=u.id WHERE u.id<>$1 AND u.role<>'admin' AND ($2='admin' OR u.role<>'super_moderator') AND ($3='' OR u.email ILIKE '%'||$3||'%' OR u.full_name ILIKE '%'||$3||'%') AND (a.verified_at IS NOT NULL OR u.role=ANY(ARRAY['staff_associate','moderator','super_moderator'])) ORDER BY u.full_name LIMIT 100`,[user.id,user.role,search]);
  return Response.json({members:result.rows},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
export async function PATCH(req:Request){
 try{
  const user=await getCurrentUser();if(!user||!canAssignRoles(user.role))throw new AccessError("Appointment access required.",403);
  const {id,role}=await req.json();
  if(typeof id!=="string"||!uuidPattern.test(id)||id===user.id)throw new AccessError("Select another account.",400);
  await ensureAccessSchema();
  await accessTransaction(async c=>{
   await lockAccessWorkflow(c);
   const actor=await lockedUser(c,user.id),target=await lockedUser(c,id);
   if(!canAssignTarget(actor.role,target.role,role))throw new AccessError("You cannot assign this access rank.",403);
   const access=await accountAccess(c,id,target.role);
   if(role!=="restore"&&!access.verified_at)throw new AccessError("Identity approval is required before staff appointment.",409);
   const next=role==="restore"?(isCommunityRole(access.verified_role)?access.verified_role:access.signup_role):role;
   if(next===target.role)throw new AccessError("This account already has that rank.");
   await c.query("UPDATE users SET role=$2,is_student_verified=$3,updated_at=now() WHERE id=$1",[id,next,next==="university_student"&&access.verified_role==="university_student"&&access.verified_identity_type==="university_id"]);
   await c.query("UPDATE role_requests SET status='cancelled',proof=NULL,reviewed_at=now(),review_note='Staff appointment changed your access.' WHERE user_id=$1 AND status='pending'",[id]);
   await audit(c,actor.id,"access_rank_changed",{targetId:id,previousRole:target.role,newRole:next});
   await notifyMember(c,id,"Access rank updated","Your active role is now "+roleLabel(next)+".");
  });
  return Response.json({ok:true},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
