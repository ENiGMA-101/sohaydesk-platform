import {getCurrentUser} from "@/lib/auth";
import {pool} from "@/db";
import {accessFailure,AccessError,accessTransaction,audit,lockedUser,lockAccessWorkflow,privateHeaders,uuidPattern} from "@/lib/access-db";
import {canModeratePosts} from "@/lib/roles";
export const dynamic="force-dynamic";
export async function GET(){
 try{
 const user=await getCurrentUser();if(!user||!canModeratePosts(user.role))throw new AccessError("Moderator access required.",403);
 const result=await pool.query("SELECT p.id,p.title,p.description,p.category,p.status,p.created_at,u.full_name FROM posts p JOIN users u ON u.id=p.author_id WHERE p.status='pending' AND p.author_id<>$1 ORDER BY p.created_at LIMIT 100",[user.id]);
 return Response.json({posts:result.rows},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
export async function PATCH(req:Request){
 try{
 const user=await getCurrentUser();if(!user||!canModeratePosts(user.role))throw new AccessError("Moderator access required.",403);
 const {id,status,note}=await req.json();
 if(typeof id!=="string"||!uuidPattern.test(id)||!["approved","rejected","changes_requested"].includes(status)||typeof note!=="string"||note.length>500)throw new AccessError("Invalid decision.");
 await accessTransaction(async c=>{
  await lockAccessWorkflow(c);const actor=await lockedUser(c,user.id);
  if(!canModeratePosts(actor.role))throw new AccessError("Moderator access required.",403);
  const result=await c.query("UPDATE posts SET status=$2,admin_notes=$3,updated_at=now() WHERE id=$1 AND status='pending' AND author_id<>$4 RETURNING author_id",[id,status,note.trim()||null,user.id]);
  if(!result.rowCount)throw new AccessError("The post is no longer pending or cannot be reviewed.",409);
  await audit(c,user.id,"post_moderated",{postId:id,status});
  await c.query("INSERT INTO notifications(user_id,type,title,message,link) VALUES($1,'post_approval','Post review completed',$2,$3)",[result.rows[0].author_id,"Your post status: "+status.replaceAll("_"," "),"/dashboard"]);
 });
 return Response.json({ok:true},{headers:privateHeaders});
 }catch(e){return accessFailure(e);}
}
