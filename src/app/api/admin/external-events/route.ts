import {canReviewEvents} from "@/lib/roles";
import {getCurrentUser} from "@/lib/auth";
import {listExternalEvents,reviewExternalEvent,syncExternalEvents,validDate} from "@/lib/external-events";
import {serviceErrorResponse} from "@/db/errors";
export const dynamic="force-dynamic";
export const maxDuration=60;
async function isAdmin(){return canReviewEvents((await getCurrentUser())?.role);}
function denied(){return Response.json({error:"Administrator or super moderator access required"},{status:403});}
export async function GET(){try{if(!await isAdmin())return denied();return Response.json({events:await listExternalEvents(true)});}catch(e){return serviceErrorResponse(e);}}
export async function POST(){try{if(!await isAdmin())return denied();return Response.json({results:await syncExternalEvents()});}catch(e){return serviceErrorResponse(e);}}
export async function PATCH(req:Request){try{
 if(!await isAdmin())return denied();
 const {id,status,date}=await req.json();
 if(typeof id!=="string"||!/^\w{64}$/.test(id)||!["approved","rejected","pending"].includes(status)||(date!=null&&!validDate(date)))return Response.json({error:"Invalid review"}, {status:400});
 if(!await reviewExternalEvent(id,status,date||null))return Response.json({error:"Provide a verified current or future date before approval."},{status:400});
 return Response.json({ok:true});
}catch(e){return serviceErrorResponse(e);}}
