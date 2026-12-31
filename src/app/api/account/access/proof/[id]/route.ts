import { getCurrentUser } from "@/lib/auth";
import { accessFailure,AccessError,ensureAccessSchema,expireProofs,privateHeaders,uuidPattern,accessTransaction,lockAccessWorkflow,lockedUser,audit } from "@/lib/access-db";
import { canReviewTarget } from "@/lib/roles";
import { decryptIdentity } from "@/lib/identity-proof";
export const dynamic="force-dynamic";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 try{
  const user=await getCurrentUser();if(!user)throw new AccessError("Sign in first.",401);
  const {id}=await params;if(!uuidPattern.test(id))throw new AccessError("Not found.",404);
  await ensureAccessSchema();await expireProofs();
  const bytes=await accessTransaction(async c=>{
  await lockAccessWorkflow(c);const actor=await lockedUser(c,user.id);
  const row=(await c.query("SELECT r.user_id,r.proof,u.role AS target_role FROM role_requests r JOIN users u ON u.id=r.user_id WHERE r.id=$1 AND r.status='pending' AND r.expires_at>now()",[id])).rows[0];
  if(!row?.proof||!(row.user_id===user.id||canReviewTarget(actor.role,row.target_role)))throw new AccessError("Not found.",404);
  const output=decryptIdentity(row.proof,id,row.user_id);
  if(row.user_id!==user.id)await audit(c,user.id,"identity_proof_viewed",{requestId:id,targetId:row.user_id});
  return output;
  });
  return new Response(new Uint8Array(bytes),{headers:{...privateHeaders,"Content-Type":"image/webp","Content-Disposition":"inline","Content-Security-Policy":"default-src 'none'; sandbox"}});
 }catch(e){return accessFailure(e);}
}
