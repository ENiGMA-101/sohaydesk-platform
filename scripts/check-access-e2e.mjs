// Use a disposable LOCAL database and LOCAL Next.js server only.
import assert from "node:assert/strict";
import pg from "pg";
import sharp from "sharp";
import {randomBytes} from "node:crypto";
const base=new URL(process.env.BASE_URL??"http://localhost:3000"),dbUrl=new URL(process.env.DATABASE_URL??"postgres://invalid");
if(!["localhost","127.0.0.1","[::1]"].includes(base.hostname)||!["localhost","127.0.0.1","[::1]"].includes(dbUrl.hostname))throw Error("Use a disposable local server and database.");
const db=new pg.Client({connectionString:dbUrl.href});
let accounts=[];
const run=Date.now()+"-"+randomBytes(3).toString("hex");
const password="T7!vN3#qB5@zJ9";
async function json(who,method,path,body){
 const response=await fetch(new URL(path,base),{method,headers:{...(who?{Cookie:who.cookie}:{}),...(body instanceof FormData?{}:{"Content-Type":"application/json"})},body:body instanceof FormData?body:body===undefined?undefined:JSON.stringify(body)});
 return {status:response.status,data:await response.json(),cookie:response.headers.get("set-cookie")?.split(";")[0]};
}
async function register(name,role="general_user"){
 const r=await json(null,"POST","/api/auth/register",{fullName:name,email:name+"-"+run+"@test.local",role,password,location:"Dhaka, Bangladesh"});
 assert.equal(r.status,200,JSON.stringify(r.data));accounts.push(r.data.user.id);return {id:r.data.user.id,cookie:r.cookie,role:r.data.user.role};
}
const access=(u)=>json(u,"GET","/api/account/access");
const review=(u,id,decision="approved")=>json(u,"PATCH","/api/access/review",{id,decision,confirmed:true,note:decision==="rejected"?"Test evidence insufficient":""});
const assign=(u,id,role)=>json(u,"PATCH","/api/access/assign",{id,role});
const submit=async(u,role)=>{
 const img=await sharp({create:{width:600,height:400,channels:3,background:"#aabbcc"}}).png().toBuffer();
 const f=new FormData();f.set("role",role);f.set("identityType","university_id");f.set("organization","Local test institution");f.set("department","Test department");f.set("consent","yes");f.set("proof",new Blob([img],{type:"image/png"}),"local-test.png");
 return json(u,"POST","/api/account/access",f);
};
const proofStatus=(u,id)=>fetch(new URL("/api/account/access/proof/"+id,base),{headers:u?{Cookie:u.cookie}:{}}).then(r=>r.status);
try{
 await db.connect();
 const admin=await register("operator"),member=await register("member","admin"),mod=await register("moderator"),staff=await register("staff"),supervisor=await register("supervisor");
 assert.equal(member.role,"general_user","forged privileged signup denied");
 await db.query("UPDATE users SET role='admin' WHERE id=$1",[admin.id]);
 assert.equal((await json(member,"GET","/api/access/review")).status,403);
 assert.equal((await json(member,"GET","/api/admin")).status,403);
 assert.equal((await json(member,"GET","/api/moderation/posts")).status,403);
 assert.equal((await assign(admin,member.id,"moderator")).status,409,"must verify before appointment");
 assert.equal((await submit(member,"faculty")).status,201);
 assert.equal((await submit(member,"alumni")).status,409);
 let row=(await access(member)).data.requests[0];assert.equal((await access(member)).data.role,"general_user");
 assert.equal(await proofStatus(null,row.id),401);
 assert.equal(await proofStatus(mod,row.id),404);
 assert.equal(await proofStatus(member,row.id),200);
 assert.equal(await proofStatus(admin,row.id),200);
 assert.equal((await review(member,row.id)).status,403);
 assert.equal((await review(admin,row.id)).status,200);
 assert.equal((await access(member)).data.role,"faculty","existing login sees updated role");
 assert.equal(await proofStatus(admin,row.id),404,"proof deleted after approval");
 assert.equal((await db.query("SELECT proof FROM role_requests WHERE id=$1",[row.id])).rows[0].proof,null);
 assert.equal((await submit(member,"alumni")).status,201);
 row=(await access(member)).data.requests[0];
 assert.equal((await review(admin,row.id,"rejected")).status,200);
 assert.equal((await access(member)).data.role,"faculty","rejection preserves approved role");
 for(const u of [mod,staff,supervisor]){
  assert.equal((await submit(u,"professional")).status,201);
  const r=(await access(u)).data.requests[0];assert.equal((await review(admin,r.id)).status,200);
 }
 assert.equal((await assign(admin,mod.id,"moderator")).status,200);
 assert.equal((await assign(admin,staff.id,"staff_associate")).status,200);
 assert.equal((await assign(admin,supervisor.id,"super_moderator")).status,200);
 assert.equal((await json(mod,"GET","/api/moderation/posts")).status,200);
 assert.equal((await json(staff,"GET","/api/moderation/posts")).status,403);
 assert.equal((await json(staff,"GET","/api/access/review")).status,200);
 assert.equal((await assign(mod,member.id,"super_moderator")).status,403);
 assert.equal((await assign(supervisor,member.id,"super_moderator")).status,403);
 assert.equal((await assign(supervisor,mod.id,"restore")).status,200);
 assert.equal((await json(mod,"GET","/api/moderation/posts")).status,403);
 assert.equal((await submit(member,"alumni")).status,201);
 row=(await access(member)).data.requests[0];
 assert.equal((await json(member,"DELETE","/api/account/access")).status,200);
 assert.equal(await proofStatus(admin,row.id),404);
 console.log("End-to-end role requests, identity privacy, approval, rejection, staff assignment, revocation and cancellation passed.");
}finally{
 if(accounts.length)await db.query("DELETE FROM users WHERE id=ANY($1::uuid[])",[accounts]).catch(()=>{});
 await db.end();
}
