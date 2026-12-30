import { NextResponse } from "next/server";
// Kept as an explicit deprecation response for clients from older releases.
export async function POST() {
  return NextResponse.json({error:"Account switching has been removed. Sign in with your own account."},{status:410});
}
