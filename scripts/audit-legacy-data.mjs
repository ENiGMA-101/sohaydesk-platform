// Read-only match against former demo seed fingerprints. A match is not proof of fabrication.
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
const databaseUrl=[process.env.DATABASE_URL,process.env.POSTGRES_URL,process.env.POSTGRES_URL_NON_POOLING].find(value=>value?.trim())?.trim();
import pg from "pg";
if (!databaseUrl) throw new Error("DATABASE_URL required.");
const groups = {
  "users": [
    "email",
    [
      "admin@sohaydesk.org",
      "tanvir.buet@sohaydesk.org",
      "sumaiya.du@sohaydesk.org",
      "mahfuz.nsu@sohaydesk.org",
      "arman.brac@sohaydesk.org",
      "nusrat.sust@sohaydesk.org",
      "dr.sadia@sohaydesk.org",
      "kamrul.hasan@sohaydesk.org",
      "rahim.shop@sohaydesk.org",
      "fariha.club@sohaydesk.org"
    ]
  ],
  "posts": [
    "title",
    [
      "Local Grocery Shop in Dhanmondi Needs Modern POS & Inventory Web System",
      "University Welfare Club Needs Bilingual Volunteer Registration & Donation Portal",
      "Mentorship & Code Review Needed for Bangla Document OCR & Handwriting Extraction",
      "Dhaka Stray Animal Rescue Initiative Needs Quick Web App for Rescue Logging",
      "Chittagong Wholesale Medical Supplies - Expiry Warning & Batch Tracking System",
      "How can undergraduate engineering students in Bangladesh prepare for competitive global remote software roles?",
      "Approaches for handling Bangla phonetic search, transliteration, and spelling variations in PostgreSQL",
      "Team Nexus won 1st Runner-Up at the National Smart Agriculture Hackathon 2025!",
      "Published Open-Source Bangla Regional Dialect Dataset with 10,000+ Verified Audio Clips",
      "Plantation Milestone: 2,500 Trees Planted Across 12 Public Universities in 2025"
    ]
  ],
  "teams": [
    "name",
    [
      "Team Nexus",
      "SUST CodeCrafters",
      "Dhaka Green Volunteers Taskforce"
    ]
  ],
  "events": [
    "title",
    [
      "BUET CSE Fest Hackathon 2026",
      "DU National Innovation & Case Competition 2026",
      "NSU Tech Summit & Career Fair 2026",
      "SUST Inter-University Programming Contest (IUPC 2026)",
      "BRACU Workshop: Generative AI & Fine-Tuning for Local Languages"
    ]
  ],
  "skill_programs": [
    "title",
    [
      "Fullstack Web Systems & Production Engineering",
      "Applied Bangla NLP & Vector Search Systems",
      "UI/UX Design Systems for Localized Emerging Markets",
      "Product Strategy & Technical Business Analysis",
      "Fullstack Web Systems & Production Engineering",
      "UI/UX Design Systems for Localized Emerging Markets"
    ]
  ],
  "certificates": [
    "title",
    [
      "Fullstack Web Systems & Production Engineering",
      "UI/UX Design Systems for Localized Emerging Markets",
      "Fullstack Web Systems & Production Engineering",
      "UI/UX Design Systems for Localized Emerging Markets"
    ]
  ],
  "collaboration_partners": [
    "name",
    [
      "BUET Computer Club (BCC)",
      "Dhaka University IT Society (DUITS)",
      "North South University Young Entrepreneurs Society (YES!)",
      "Bangladesh Open Source Network (BdOSN)",
      "BASIS Students' Forum"
    ]
  ]
};
const pool = new pg.Pool({connectionString:databaseUrl});
let count = 0;
try {
  for (const [table, [column, values]] of Object.entries(groups)) {
    const result = await pool.query(`SELECT id, "${column}" AS fingerprint FROM "${table}" WHERE "${column}" = ANY($1::text[])`, [values]);
    count += result.rowCount;
    console.log(`
${table}: ${result.rowCount} possible legacy records`);
    console.table(result.rows);
  }
  console.log(`
${count} possible matches; inspect manually. No rows changed.`);
  if (count) process.exitCode = 2;
} finally {
  await pool.end();
}
