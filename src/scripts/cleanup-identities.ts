import {loadEnvConfig} from "@next/env";
loadEnvConfig(process.cwd());
async function run(){
 const {pool}=await import("../db");
 try{const {ensureAccessSchema,expireProofs}=await import("../lib/access-db");await ensureAccessSchema();await expireProofs();console.log("Expired identity proofs cleared.");}
 catch{console.error("Cleanup failed. Check DATABASE_URL and database permissions.");process.exitCode=1;}
 finally{await pool.end();}
}
void run();
