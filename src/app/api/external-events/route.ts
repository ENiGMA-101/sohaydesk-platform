import {listExternalEvents} from "@/lib/external-events";
import {serviceErrorResponse} from "@/db/errors";
export const dynamic="force-dynamic";
export async function GET(){
 try{return Response.json({events:await listExternalEvents()},{headers:{"Cache-Control":"no-store"}});}
 catch(e){return serviceErrorResponse(e);}
}
