import { NextRequest, NextResponse } from "next/server";
import { SEB_SESSION_COOKIE, verifySebSession } from "@/lib/seb-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const verified = verifySebSession(request.cookies.get(SEB_SESSION_COOKIE)?.value);
  return NextResponse.json(
    { verified, environment: verified ? "safe-exam-browser" : null },
    { status: verified ? 200 : 403, headers: { "Cache-Control": "no-store" } }
  );
}
