import { NextRequest, NextResponse } from "next/server";

async function verifySebRequest(request: NextRequest): Promise<boolean> {
  const browserKeys = (process.env.SEB_BROWSER_EXAM_KEYS ?? "").split(",").map((v) => v.trim()).filter(Boolean);
  const configKeys = (process.env.SEB_CONFIG_KEYS ?? "").split(",").map((v) => v.trim()).filter(Boolean);
  if (browserKeys.length === 0 && configKeys.length === 0) return false;

  const url = new URL(request.url);
  url.hash = "";
  const input = new TextEncoder().encode(url.toString());

  const checks: Array<[string | null, string[]]> = [
    [request.headers.get("x-safeexambrowser-requesthash"), browserKeys],
    [request.headers.get("x-safeexambrowser-configkeyhash"), configKeys],
  ];

  for (const [provided, keys] of checks) {
    if (!provided) continue;
    const received = provided.trim().toLowerCase();
    for (const key of keys) {
      const payload = new TextEncoder().encode(url.toString() + key);
      const digest = await crypto.subtle.digest("SHA-256", payload);
      const expected = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
      if (received.length === expected.length && received === expected) return true;
    }
  }
  return false;
}

export async function middleware(request: NextRequest) {
  const isStrictExam = request.nextUrl.pathname === "/exam" && request.nextUrl.searchParams.get("mode") === "strict";
  const isStrictApi = request.nextUrl.pathname.startsWith("/api/exam/strict/");
  if (!isStrictExam && !isStrictApi) return NextResponse.next();

  if (await verifySebRequest(request)) return NextResponse.next();

  if (isStrictApi) {
    return NextResponse.json(
      { verified: false, error: "A valid Safe Exam Browser configuration is required." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.redirect(new URL("/security?seb=required", request.url));
}

export const config = {
  matcher: ["/exam", "/api/exam/strict/:path*"],
};
