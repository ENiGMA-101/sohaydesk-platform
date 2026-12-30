import { db, ensureDatabase } from "./index";
import { skills } from "./schema";

/** Reference taxonomy only. No accounts, events, endorsements or activity. */
export async function seedDatabase() {
  await ensureDatabase();
  const taxonomy = [
    ["Next.js","Technical"],["React","Technical"],["Node.js","Technical"],["PostgreSQL","Technical"],
    ["Python","Technical"],["FastAPI","Technical"],["Tailwind CSS","Technical"],["UI/UX Design","Design"],
    ["Figma","Design"],["Business Analysis","Business"],["Digital Marketing","Business"],
    ["Machine Learning","AI & Data"],["PyTorch","AI & Data"],["Bangla NLP","AI & Data"],
    ["System Architecture","Technical"],["Community Organizing","Social"],
    ["Bangla Content Writing","Communication"],["Research","Research"],["Data Analysis","Research"],
    ["Project Management","Business"],["Accounting","Business"],["Graphic Design","Design"],
  ];
  await db.insert(skills).values(taxonomy.map(([name,category])=>({name,category}))).onConflictDoNothing();
  console.log("Reference skill taxonomy initialized. No user or activity records created.");
}
