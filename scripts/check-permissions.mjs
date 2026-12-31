// End-to-end permission checks. Run against a THROWAWAY database only:
//   BASE_URL=http://localhost:3000 DATABASE_URL=... node scripts/check-permissions.mjs
import assert from "node:assert/strict";
import pg from "pg";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
if (!/localhost|127\.0\.0\.1/.test(BASE) || !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")) {
  throw new Error("Refusing to run against a non-local server or database.");
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });

async function call(who, method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(who ? { Cookie: who.cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, cookie: res.headers.get("set-cookie")?.split(";")[0], data: await res.json() };
}
const run = Date.now();
async function register(name) {
  const r = await call(null, "POST", "/api/auth/register", { email: `${name}${run}@test.local`, password: "W9!tY7#rL5@bK2", fullName: name, location: "Dhaka, Bangladesh" });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return { cookie: r.cookie, id: r.data.user.id };
}
let passed = 0;
function check(label, actual, expected) {
  assert.deepEqual(actual, expected, label);
  console.log("ok -", label);
  passed++;
}

const owner = await register("owner"), worker = await register("worker"), stranger = await register("stranger");
await db.connect();

const post = (await call(owner, "POST", "/api/posts", { title: "Need help", description: "Test", category: "help", location: "Dhaka, Bangladesh" })).data.post;
const apply = { postId: post.id, applicantType: "individual", proposal: "I can", estimatedDuration: "2 days" };
check("cannot apply to an unapproved post", (await call(worker, "POST", "/api/applications", apply)).status, 409);
await db.query("UPDATE posts SET status='approved' WHERE id=$1", [post.id]);
const app = (await call(worker, "POST", "/api/applications", apply)).data.application;
check("cannot apply twice", (await call(worker, "POST", "/api/applications", apply)).status, 409);

const accept = () => call(owner, "PATCH", `/api/applications/${app.id}/status`, { action: "accept" });
const both = await Promise.all([accept(), accept()]);
check("simultaneous accepts make one task", both.map((r) => r.status).sort(), [200, 409]);
check("cannot accept again", (await accept()).status, 409);
const taskId = both.find((r) => r.status === 200).data.taskId;
const task = (who, action, extra = {}) => call(who, "PATCH", `/api/tasks/${taskId}`, { action, ...extra });

check("logged-out visitor cannot read task", (await call(null, "GET", `/api/tasks/${taskId}`)).status, 401);
check("stranger cannot read task", (await call(stranger, "GET", `/api/tasks/${taskId}`)).status, 404);
check("worker can read task", (await call(worker, "GET", `/api/tasks/${taskId}`)).data.canWork, true);
for (const action of ["start", "submit", "dispute"]) {
  check(`stranger cannot ${action}`, (await task(stranger, action, { submissionNotes: "x" })).status, 403);
}
check("owner cannot submit for the worker", (await task(owner, "submit", { submissionNotes: "x" })).status, 403);
check("cannot verify before submission", (await task(owner, "verify_complete")).status, 409);
check("worker starts", (await task(worker, "start")).status, 200);
check("worker submits", (await task(worker, "submit", { submissionNotes: "done" })).status, 200);
check("worker cannot verify own work", (await task(worker, "verify_complete")).status, 403);
const verified = await Promise.all([task(owner, "verify_complete"), task(owner, "verify_complete")]);
check("one of two simultaneous verifies succeeds", verified.filter((r) => r.status === 200 && r.data.success).length, 1);
const xp = await db.query("SELECT xp, (SELECT count(*)::int FROM reward_transactions WHERE task_id=$2) AS payouts FROM users WHERE id=$1", [worker.id, taskId]);
check("reward paid exactly once", xp.rows[0], { xp: 300, payouts: 1 });
check("completed task cannot be disputed", (await task(worker, "dispute")).status, 409);

const teamA = (await call(owner, "POST", "/api/teams", { name: "A", description: "d", specialization: "s" })).data.team;
const teamB = (await call(stranger, "POST", "/api/teams", { name: "B", description: "d", specialization: "s" })).data.team;
const invite = (await call(owner, "POST", `/api/teams/${teamA.id}/invite`, { inviteeId: worker.id })).data.invitation;
const join = (teamId) => call(worker, "PATCH", `/api/teams/${teamId}/invite`, { invitationId: invite.id, action: "accept" });
check("invite cannot be used on another team", (await join(teamB.id)).status, 404);
check("invite works on its own team", (await join(teamA.id)).status, 200);
check("team API hides leader email", "leaderEmail" in (await call(null, "GET", `/api/teams/${teamA.id}`)).data.team, false);

console.log(`\n${passed} checks passed`);
await db.end();
