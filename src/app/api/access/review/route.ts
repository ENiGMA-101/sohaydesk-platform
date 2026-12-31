import { getCurrentUser } from "@/lib/auth";
import { pool } from "@/db";
import { accessFailure,accessTransaction,AccessError,accountAccess,audit,ensureAccessSchema,expireProofs,lockedUser,lockAccessWorkflow,notifyMember,privateHeaders,uuidPattern } from "@/lib/access-db";
import { canReviewRoles,canReviewTarget,isCommunityRole,roleLabel } from "@/lib/roles";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const user=await getCurrentUser();if(!user||!canReviewRoles(user.role))throw new AccessError("Verification staff access required.",403);
  await ensureAccessSchema();await expireProofs();
  const result=await pool.query(`SELECT r.id,r.user_id,r.requested_role,r.identity_type,r.organization,r.department,r.created_at,r.expires_at,u.full_name,u.email,u.role AS current_role FROM role_requests r JOIN users u ON u.id=r.user_id WHERE r.status='pending' AND r.expires_at>now() AND r.user_id<>$1 AND u.role=ANY($2::text[]) ORDER BY r.created_at LIMIT 100`,[user.id,["general_user","university_student","professional","collaborator","faculty","alumni"]]);
  return Response.json({requests:result.rows},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
export async function PATCH(req:Request){
 try{
  const user=await getCurrentUser();if(!user||!canReviewRoles(user.role))throw new AccessError("Verification staff access required.",403);
  const {id,decision,note,confirmed}=await req.json();
  if(typeof id!=="string"||!uuidPattern.test(id)||!["approved","rejected"].includes(decision)||typeof note!=="string"||note.length>500||decision==="approved"&&confirmed!==true||decision==="rejected"&&!note.trim())throw new AccessError("Confirm the identity for approval, or give a rejection reason.");
  await ensureAccessSchema();await expireProofs();
  await accessTransaction(async c=>{
   await lockAccessWorkflow(c);
   const actor=await lockedUser(c,user.id);
   const row=(await c.query("SELECT id,user_id,requested_role,identity_type,organization,department FROM role_requests WHERE id=$1 AND status='pending' AND expires_at>now() AND proof IS NOT NULL FOR UPDATE",[id])).rows[0];
   if(!row)throw new AccessError("This request has already been handled or expired.",409);
   const target=await lockedUser(c,row.user_id);
   if(target.id===actor.id||!canReviewTarget(actor.role,target.role)||!isCommunityRole(row.requested_role))throw new AccessError("You cannot review this account.",403);
   await accountAccess(c,target.id,target.role);
   if(decision==="approved"){
    await c.query("UPDATE users SET role=$2,is_student_verified=$3,university=CASE WHEN $4='university_id' THEN $5 ELSE university END,department=CASE WHEN $4='university_id' THEN $6 ELSE department END,updated_at=now() WHERE id=$1",[target.id,row.requested_role,row.requested_role==="university_student"&&row.identity_type==="university_id",row.identity_type,row.organization,row.department]);
    await c.query("UPDATE account_access SET verified_at=now(),verified_role=$2,verified_identity_type=$3 WHERE user_id=$1",[target.id,row.requested_role,row.identity_type]);
   }
   await c.query("UPDATE role_requests SET status=$2,reviewed_by=$3,reviewed_at=now(),review_note=$4,proof=NULL WHERE id=$1",[id,decision,actor.id,note.trim()||null]);
   await audit(c,actor.id,"role_request_"+decision,{requestId:id,targetId:target.id,requestedRole:row.requested_role});
   await notifyMember(c,target.id,"Role application "+decision,decision==="approved"?"Your "+roleLabel(row.requested_role)+" access is active.": "Your existing access is unchanged. See the review reason in Role & verification.");
  });
  return Response.json({ok:true},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
