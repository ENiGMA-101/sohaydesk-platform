import { ensureDatabase, pool } from "@/db";
import type { PoolClient } from "pg";
import { signupRoles } from "./roles";
export class AccessError extends Error { constructor(message:string,public status=400){super(message);} }
let ready:Promise<void>|undefined;
export async function accessTransaction<T>(work:(client:PoolClient)=>Promise<T>):Promise<T>{
 const c=await pool.connect();
 try{ await c.query("BEGIN"); const result=await work(c); await c.query("COMMIT"); return result; }
 catch(e){await c.query("ROLLBACK").catch(()=>{});throw e;}finally{c.release();}
}
export function ensureAccessSchema(){
 if(!ready){
  ready=(async()=>{
   await ensureDatabase();
   await accessTransaction(async c=>{
    await c.query("SELECT pg_advisory_xact_lock(208602619,902622)");
    await c.query(`CREATE TABLE IF NOT EXISTS public.account_access (
      user_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
      signup_role text NOT NULL CHECK(signup_role IN ('general_user','university_student','professional')),
      verified_at timestamptz, verified_role text, verified_identity_type text
    )`);
    await c.query(`CREATE TABLE IF NOT EXISTS public.role_requests (
      id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      requested_role text NOT NULL CHECK(requested_role IN ('general_user','university_student','professional','collaborator','faculty','alumni')),
      identity_type text NOT NULL CHECK(identity_type IN ('university_id','job_id')),
      organization text NOT NULL, department text, proof bytea, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled','expired')),
      created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL DEFAULT now()+interval '30 days',
      reviewed_at timestamptz, reviewed_by uuid REFERENCES public.users(id) ON DELETE SET NULL, review_note text
    )`);
    await c.query("CREATE UNIQUE INDEX IF NOT EXISTS role_requests_one_pending ON public.role_requests (user_id) WHERE status='pending'");
    await c.query("ALTER TABLE public.account_access ENABLE ROW LEVEL SECURITY");
    await c.query("ALTER TABLE public.role_requests ENABLE ROW LEVEL SECURITY");
    await c.query("REVOKE ALL ON public.account_access,public.role_requests FROM PUBLIC");
    for(const role of ["anon","authenticated","service_role"]) {
     const result=await c.query("SELECT 1 FROM pg_roles WHERE rolname=$1",[role]);
     if(result.rowCount)await c.query(`REVOKE ALL ON public.account_access, public.role_requests FROM ${role}`);
    }
   });
  })();ready.catch(()=>{ready=undefined;});
 }
 return ready;
}
export async function expireProofs(c:Pick<PoolClient,"query">=pool) {
 await c.query("UPDATE public.role_requests SET status='expired',proof=NULL,reviewed_at=now() WHERE status='pending' AND expires_at<=now()");
}
export async function accountAccess(c:PoolClient,id:string,currentRole:string){
 const base=signupRoles.find(r=>r===currentRole)??"general_user";
 await c.query("INSERT INTO public.account_access(user_id,signup_role) VALUES($1,$2) ON CONFLICT(user_id) DO NOTHING",[id,base]);
 const result=await c.query("SELECT signup_role, verified_at, verified_role, verified_identity_type FROM public.account_access WHERE user_id=$1",[id]);
 return result.rows[0];
}
export async function lockedUser(c:PoolClient,id:string){
 const r=await c.query("SELECT id,role,full_name,university,department FROM public.users WHERE id=$1 FOR UPDATE",[id]);
 if(!r.rows[0])throw new AccessError("Account not found.",404);
 return r.rows[0];
}
export async function audit(c:PoolClient,actor:string,action:string,detail:object){
 await c.query("INSERT INTO public.audit_logs(user_id,action,details) VALUES($1,$2,$3)",[actor,action,JSON.stringify(detail)]);
}
export async function notifyMember(c:PoolClient,id:string,title:string,message:string){
 await c.query("INSERT INTO public.notifications(user_id,type,title,message,link) VALUES($1,'system',$2,$3,'/account/role')",[id,title,message]);
}
export function accessFailure(e:unknown){
 if(e instanceof AccessError)return Response.json({error:e.message},{status:e.status,headers:{"Cache-Control":"no-store"}});
 console.error("Access workflow failed.",(e as {code?:string})?.code??"unknown");
 return Response.json({error:"Role verification is unavailable. Check database setup and try again."},{status:503,headers:{"Cache-Control":"no-store"}});
}
export const privateHeaders={"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"};
export const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function lockAccessWorkflow(c:PoolClient){await c.query("SELECT pg_advisory_xact_lock(208602619,902623)");}
