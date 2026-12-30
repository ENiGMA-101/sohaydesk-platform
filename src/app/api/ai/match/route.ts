import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { posts, users, teams, userSkills } from "@/db/schema";
import { eq } from "drizzle-orm";

const concepts: string[][] = [
  ["pos","inventory","shop","দোকান","ইনভেন্টরি","বিলিং"],
  ["web","website","react","next.js","ওয়েবসাইট","ডেভেলপমেন্ট"],
  ["mobile","android","app","অ্যাপ"],
  ["design","figma","ui/ux","ডিজাইন","গ্রাফিক্স"],
  ["machine learning","nlp","ocr","এআই","মেশিন লার্নিং"],
  ["volunteer","স্বেচ্ছাসেবক","ত্রাণ"],
];
const publicUserFields = {
  id:users.id, fullName:users.fullName, avatarUrl:users.avatarUrl,headline:users.headline,
  university:users.university,department:users.department,availability:users.availability,
};
const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase().trim();
function includesTerm(text:string,term:string){
  const source=norm(text), needle=norm(term);
  if (!needle) return false;
  // English terms match at word edges, including programming terms with punctuation.
  if (/^[a-z0-9]/i.test(needle)) {
    const escaped=needle.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,"i").test(source);
  }
  return source.includes(needle);
}
function relevance(text:string,query:string) {
  const terms=[...new Set(norm(query).split(/\s+/).filter(t=>t.length>1))];
  const direct=terms.filter(t=>includesTerm(text,t));
  const related=concepts.filter(group=>group.some(t=>includesTerm(query,t)) && group.some(t=>includesTerm(text,t)));
  return direct.length+related.length;
}
export async function POST(req: Request) {
  try {
    const { action,query,projectSkills,cvText }=await req.json();
    if(action==="extract_cv_skills"){
      if(typeof cvText!=="string"||!cvText.trim()||cvText.length>30000) return NextResponse.json({error:"Paste your CV text (up to 30,000 characters)."},{status:400});
      const knownSkills=["Next.js","React","Node.js","PostgreSQL","Tailwind CSS","Python","FastAPI","UI/UX Design","Figma","Business Analysis","Machine Learning","PyTorch","Bangla NLP","Docker","Git","Excel","Accounting","Data Analysis","Digital Marketing","Graphic Design","Project Management","Research"];
      return NextResponse.json({success:true,extractedSkills:knownSkills.filter(s=>includesTerm(cvText,s)),method:"Literal skill mentions only; not independently verified."});
    }
    if(action==="semantic_search"){
      await ensureDatabase();
      if(typeof query!=="string"||!query.trim()||query.length>1000) return NextResponse.json({error:"Enter a search query of 1–1,000 characters."},{status:400});
      const [allPosts,allTeams,allUsers,skills]=await Promise.all([
        db.select({id:posts.id,title:posts.title,description:posts.description,location:posts.location,requiredSkills:posts.requiredSkills}).from(posts).where(eq(posts.status,"approved")),
        db.select({id:teams.id,name:teams.name,description:teams.description,specialization:teams.specialization,requiredSkills:teams.requiredSkills}).from(teams),
        db.select(publicUserFields).from(users), db.select().from(userSkills),
      ]);
      const rank=<T,>(list:T[],text:(item:T)=>string,limit:number)=>list.map(x=>({...x,matchScore:relevance(text(x),query)})).filter(x=>x.matchScore>0).sort((a,b)=>b.matchScore-a.matchScore).slice(0,limit);
      return NextResponse.json({success:true,results:{
        posts:rank(allPosts,p=>[p.title,p.description,p.location,...(p.requiredSkills||[])].join(" "),5),
        teams:rank(allTeams,t=>[t.name,t.description,t.specialization,...(t.requiredSkills||[])].join(" "),4),
        people:rank(allUsers,u=>[u.fullName,u.headline,u.university,u.department,...skills.filter(s=>s.userId===u.id).map(s=>s.skillName)].join(" "),4),
      },method:"Bangla/English keyword relevance, not an AI confidence probability."});
    }
    if(action==="team_recommendation"){
      await ensureDatabase();
      if(!Array.isArray(projectSkills)||!projectSkills.length) return NextResponse.json({error:"Enter the project skills you need."},{status:400});
      const requested=[...new Set(projectSkills.filter((s):s is string=>typeof s==="string").map(norm).filter(Boolean))].slice(0,30);
      if(!requested.length) return NextResponse.json({error:"Enter valid skills."},{status:400});
      const [candidates,skillRows]=await Promise.all([db.select(publicUserFields).from(users).where(eq(users.availability,"available_for_team")),db.select().from(userSkills)]);
      const members=candidates.map(u=>{
        const actual=[...new Set(skillRows.filter(s=>s.userId===u.id).map(s=>s.skillName))];
        const matching=actual.filter(s=>requested.includes(norm(s)));
        return {...u,matchedSkills:matching,matchedCount:new Set(matching.map(norm)).size,requestedCount:requested.length};
      }).filter(u=>u.matchedCount>0).sort((a,b)=>b.matchedCount-a.matchedCount||a.fullName.localeCompare(b.fullName)).slice(0,12);
      return NextResponse.json({success:true,recommendedMembers:members,method:"Matches against profile-listed skills of members available for teams."});
    }
    return NextResponse.json({error:"Invalid action"},{status:400});
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
