import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSebSession, SEB_SESSION_COOKIE } from "@/lib/seb-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function matchesRequestHash(url: string, headerValue: string | null, keys: string[]): boolean {
  if (!headerValue || !/^[a-f0-9]{64}$/i.test(headerValue.trim())) return false;
  const normalizedUrl = new URL(url);
  normalizedUrl.hash = "";
  const absoluteUrl = normalizedUrl.toString();
  const supplied = Buffer.from(headerValue.trim(), "hex");
  return keys.some((key) => {
    const expected = createHash("sha256").update(absoluteUrl + key, "utf8").digest();
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  });
}

export async function POST(request: Request) {
  const browserExamKeys = (process.env.SEB_BROWSER_EXAM_KEYS ?? "").split(",").map((key) => key.trim()).filter(Boolean);
  const configKeys = (process.env.SEB_CONFIG_KEYS ?? "").split(",").map((key) => key.trim()).filter(Boolean);

  if (browserExamKeys.length === 0 && configKeys.length === 0) {
    return NextResponse.json({ verified: false, error: "Strict mode is not configured by the exam administrator yet." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  if ((process.env.SEB_SESSION_SECRET ?? "").length < 32) {
    return NextResponse.json({ verified: false, error: "Strict mode session signing is not configured. Contact the exam administrator." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const verified =
    matchesRequestHash(request.url, request.headers.get("x-safeexambrowser-requesthash"), browserExamKeys) ||
    matchesRequestHash(request.url, request.headers.get("x-safeexambrowser-configkeyhash"), configKeys);

  if (!verified) {
    return NextResponse.json({ verified: false, error: "Safe Exam Browser could not be verified. Launch the exam with the approved .seb configuration." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  const session = createSebSession();
  const response = NextResponse.json({ verified: true, environment: "safe-exam-browser" }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(SEB_SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}
