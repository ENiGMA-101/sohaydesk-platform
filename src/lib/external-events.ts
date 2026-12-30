import { createHash } from "node:crypto";
import {pool,ensureDatabase} from "@/db";

export type ExternalEvent = {id:string;title:string;dateLabel:string;startDate:string|null;location:string;url:string;description:string;source:"SerpApi"|"Codeforces";scope:"Bangladesh"|"Online worldwide";status:"pending"|"approved"|"rejected";fetchedAt:string};
type Candidate = Omit<ExternalEvent,"id"|"status"|"fetchedAt">;
let preparation:Promise<void>|undefined;
export function ensureExternalEventCache(){
  return preparation ??= (async()=>{
    await ensureDatabase();
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(208602619, 902622)");
      await client.query(`CREATE TABLE IF NOT EXISTS public.external_event_cache (
        id text PRIMARY KEY, title text NOT NULL, date_label text NOT NULL, start_date date, location text NOT NULL,
        url text NOT NULL, description text NOT NULL DEFAULT '', source text NOT NULL, scope text NOT NULL,
        status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
        fetched_at timestamptz NOT NULL DEFAULT now()
      )`);
      await client.query("ALTER TABLE public.external_event_cache ENABLE ROW LEVEL SECURITY");
      await client.query("REVOKE ALL ON public.external_event_cache FROM PUBLIC");
      await client.query("CREATE INDEX IF NOT EXISTS external_event_status_date ON public.external_event_cache(status,start_date)");
      await client.query("COMMIT");
    } catch(e){await client.query("ROLLBACK").catch(()=>{});throw e;} finally {client.release();}
  })().catch(e=>{preparation=undefined;throw e;});
}
const fields=`id,title,date_label AS "dateLabel",to_char(start_date,'YYYY-MM-DD') AS "startDate",location,url,description,source,scope,status,fetched_at AS "fetchedAt"`;
export async function listExternalEvents(admin=false){
  if(admin) await ensureExternalEventCache();
  else {
    await ensureDatabase();
    const r=await pool.query("SELECT to_regclass('public.external_event_cache') AS name");
    if(!r.rows[0]?.name)return [];
  }
  const result=await pool.query<ExternalEvent>(`SELECT ${fields} FROM public.external_event_cache ${admin?"":"WHERE status='approved' AND start_date >= (now() AT TIME ZONE 'Asia/Dhaka')::date AND fetched_at >= now() - interval '21 days'"} ORDER BY ${admin?"CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, fetched_at DESC":"start_date ASC"} LIMIT 200`);
  return result.rows;
}
const clean=(s:unknown,max:number)=>typeof s==="string"?s.replace(/\s+/g," ").trim().slice(0,max):"";
const url=(v:unknown)=>{try{if(typeof v!=="string")return "";const u=new URL(v);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href.slice(0,2000):"";}catch{return ""}};
export function validDate(value:unknown):value is string {
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(value+"T00:00:00Z");return !isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
}
function explicitDate(start:unknown,when:unknown):string|null{
  if(validDate(start))return start;
  // Never infer the year if not actually supplied by the provider.
  if(typeof start!=="string")return null;
  const year=(typeof when==="string"?when:start).match(/\b20\d{2}\b/)?.[0] ?? start.match(/\b20\d{2}\b/)?.[0];
  if(!year)return null;
  const value=/\b20\d{2}\b/.test(start)?start:start+" "+year;
  const d=new Date(value+" UTC");return isNaN(d.getTime())?null:d.toISOString().slice(0,10);
}
export function parseSerpEvent(raw:unknown):Candidate|null{
  if(!raw||typeof raw!=="object")return null;
  const r=raw as Record<string,unknown>;
  const date=(r.date&&typeof r.date==="object"?r.date:{}) as Record<string,unknown>;
  const title=clean(r.title,220), website=url(r.link), dateLabel=clean(date.when||date.start_date,160);
  const location=Array.isArray(r.address)?r.address.map(a=>clean(a,150)).filter(Boolean).join(", ").slice(0,350):clean(r.address,350);
  // Search intent is not proof of geography. Require Bangladesh/Dhaka in the listing itself.
  if(!title||!website||!dateLabel||!/(bangladesh|dhaka|dacca|chattogram|chittagong|sylhet|rajshahi|khulna|gazipur|savar|barishal|mymensingh|rangpur)/i.test(location))return null;
  return {title,url:website,dateLabel,startDate:explicitDate(date.start_date,date.when),location,description:clean(r.description,600),source:"SerpApi",scope:"Bangladesh"};
}
export function eventId(c:Candidate){
  return createHash("sha256").update([c.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim(),c.startDate||c.dateLabel.toLowerCase(),c.scope].join("|")).digest("hex");
}
async function jsonFromApi(endpoint:string){
  const response=await fetch(endpoint,{cache:"no-store",signal:AbortSignal.timeout(14000),headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("provider_unavailable");
  return response.json();
}
async function insertCandidate(c:Candidate) {
  // Repeated sightings never silently re-approve a rejected event. Material changes
  // to date, link or location send an approved listing back to review.
  await pool.query(`INSERT INTO public.external_event_cache(id,title,date_label,start_date,location,url,description,source,scope)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
    ON CONFLICT (id) DO UPDATE SET date_label=EXCLUDED.date_label,location=EXCLUDED.location,
      url=EXCLUDED.url,description=EXCLUDED.description,fetched_at=now(),
      status=CASE WHEN external_event_cache.status='approved' AND
      (external_event_cache.url<>EXCLUDED.url OR external_event_cache.location<>EXCLUDED.location)
      THEN 'pending' ELSE external_event_cache.status END`,
    [eventId(c),c.title,c.dateLabel,c.startDate,c.location,c.url,c.description,c.source,c.scope]);
}
export async function syncExternalEvents(){
  await ensureExternalEventCache();
  const results:{source:string;status:string;count:number}[]=[];
  const key=process.env.SERPAPI_API_KEY?.trim();
  if(key){
    for(const query of ["University of Asia Pacific Dhaka Bangladesh upcoming university events","Dhaka Bangladesh university seminars workshops conferences upcoming events"]){
      try {
        const params=new URLSearchParams({engine:"google_events",q:query,hl:"en",gl:"us",api_key:key});
        const data=await jsonFromApi("https://serpapi.com/search.json?"+params);
        if(data.error)throw new Error("provider_error");
        const items=(Array.isArray(data.events_results)?data.events_results:[]).slice(0,50).map(parseSerpEvent).filter((x:Candidate|null):x is Candidate=>!!x);
        for(const item of items)await insertCandidate(item);
        results.push({source:"SerpApi: "+query,status:"ok",count:items.length});
      }catch{results.push({source:"SerpApi: "+query,status:"unavailable; check key/plan and provider",count:0});}
    }
  }else results.push({source:"SerpApi",status:"not configured",count:0});
  if(process.env.CODEFORCES_SYNC_ENABLED==="true"){
    try{
      const data=await jsonFromApi("https://codeforces.com/api/contest.list?gym=false");
      if(data.status!=="OK"||!Array.isArray(data.result))throw new Error("provider_error");
      const upcoming=data.result.filter((v:Record<string,unknown>)=>v.phase==="BEFORE"&&typeof v.startTimeSeconds==="number"&&v.startTimeSeconds>Date.now()/1000&&Number.isInteger(v.id)).slice(0,30);
      for(const r of upcoming){
        const at=new Date(r.startTimeSeconds*1000);
        const startDate=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit",day:"2-digit"}).format(at);
        if(!validDate(startDate))continue;
        const dateLabel=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dhaka",dateStyle:"medium",timeStyle:"short"}).format(at)+" (Dhaka time)";
        await insertCandidate({title:clean(r.name,220),dateLabel,startDate,location:"Online · worldwide",url:"https://codeforces.com/contest/"+r.id,description:"Online programming contest. Check eligibility and registration on Codeforces.",source:"Codeforces",scope:"Online worldwide"});
      }
      results.push({source:"Codeforces",status:"ok",count:upcoming.length});
    }catch{results.push({source:"Codeforces",status:"unavailable",count:0});}
  }else results.push({source:"Codeforces",status:"disabled",count:0});
  return results;
}
export async function reviewExternalEvent(id:string,status:"approved"|"rejected"|"pending",date:string|null){
  await ensureExternalEventCache();
  const result=await pool.query(`UPDATE public.external_event_cache SET status=$2,start_date=COALESCE($3::date,start_date) WHERE id=$1 AND ($2<>'approved' OR COALESCE($3::date,start_date) >= (now() AT TIME ZONE 'Asia/Dhaka')::date) RETURNING id`,[id,status,date]);
  return !!result.rowCount;
}
