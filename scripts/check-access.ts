import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import sharp from "sharp";
import {signupRoles,communityRoles,staffRoles,canReviewRoles,canReviewTarget,canAssignRoles,canAssignTarget,canModeratePosts,canReviewEvents} from "../src/lib/roles";
import {strongPassword,passwordStrength,suggestPassword} from "../src/lib/password";
import {encryptIdentity,decryptIdentity} from "../src/lib/identity-proof";
async function run(){
 const all=[...communityRoles,...staffRoles,"admin",null,"unknown"];
 for(const role of all){
  assert.equal(canReviewRoles(role),["admin",...staffRoles].includes(role as never));
  assert.equal(canModeratePosts(role),["admin","moderator","super_moderator"].includes(role as never));
  assert.equal(canReviewEvents(role),["admin","super_moderator"].includes(role as never));
  for(const target of all){
   assert.equal(canReviewTarget(role,target),canReviewRoles(role)&&communityRoles.includes(target as never));
   assert.equal(canAssignTarget(role,target,"admin"),false);
   if(!canAssignRoles(role))for(const next of [...staffRoles,"restore"])assert.equal(canAssignTarget(role,target,next),false);
  }
 }
 for(const next of staffRoles)assert.equal(canAssignTarget("admin","general_user",next),true);
 assert.equal(canAssignTarget("super_moderator","general_user","super_moderator"),false);
 assert.equal(canAssignTarget("super_moderator","super_moderator","restore"),false);
 assert.equal(canAssignTarget("admin","admin","restore"),false);
 assert.equal(canAssignTarget("moderator","general_user","moderator"),false);
 assert.equal(canAssignTarget("staff_associate","general_user","staff_associate"),false);
 assert.deepEqual([...signupRoles],["general_user","university_student","professional"]);
 assert.equal(passwordStrength("password123"),"Weak");
 assert.equal(passwordStrength("longlowercase"),"Moderate");
 assert.equal(strongPassword("c0rrect!F0x#R8"),true);
 assert.equal(strongPassword("A1!"+ "x".repeat(80)),false);
 for(let i=0;i<30;i++)assert.equal(strongPassword(suggestPassword()),true);
 process.env.IDENTITY_ENCRYPTION_KEY=randomBytes(32).toString("hex");
 const raw=await sharp({create:{width:900,height:600,channels:3,background:"#d6e3f1"}}).png().toBuffer();
 const proof=await encryptIdentity(new Blob([new Uint8Array(raw)],{type:"image/png"}),"request-1","user-1");
 assert.notDeepEqual(proof,raw);
 assert.equal((await sharp(decryptIdentity(proof,"request-1","user-1")).metadata()).format,"webp");
 assert.throws(()=>decryptIdentity(proof,"request-1","user-2"));
 const corrupt=Buffer.from(proof);corrupt[corrupt.length-1]^=1;
 assert.throws(()=>decryptIdentity(corrupt,"request-1","user-1"));
 await assert.rejects(()=>encryptIdentity(new Blob(["not an image"],{type:"image/png"}),"r","u"));
 for(const format of ["jpeg","webp"] as const){
  const image=await sharp(raw).toFormat(format).toBuffer();
  assert((await encryptIdentity(new Blob([new Uint8Array(image)],{type:"image/"+format}),"r","u")).length>28);
 }
 console.log("Access hierarchy, signup allowlist, password policy, image conversion, encryption and tamper detection passed.");
}
run().catch(e=>{console.error(e);process.exitCode=1;});
