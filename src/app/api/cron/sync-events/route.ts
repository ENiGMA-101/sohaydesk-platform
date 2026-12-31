import {ensureAccessSchema,expireProofs} from "@/lib/access-db";
import {timingSafeEqual} from "node:crypto";
import {syncExternalEvents} from "@/lib/external-events";
import {serviceErrorResponse} from "@/db/errors";
export const dynamic="force-dynamic";
export const maxDuration=60;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 const received=request.headers.get("authorization")||"";
 const expected=secret?"Bearer "+secret:"";
 if(!secret||secret.length<32||Buffer.byteLength(received)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(received),Buffer.from(expected)))return Response.json({error:"Unauthorized"},{status:401});
 try{await ensureAccessSchema();await expireProofs();return Response.json({results:await syncExternalEvents()});}catch(e){return serviceErrorResponse(e);}
}
