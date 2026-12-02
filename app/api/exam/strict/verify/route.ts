import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function matchesRequestHash(url: string, headerValue: string | null, keys: string[]): boolean {
  if (!headerValue) return false;
  const normalizedUrl = new URL(url);
  normalizedUrl.hash = "";
  const absoluteUrl = normalizedUrl.toString();
  return keys.some((key) => {
    const expected = createHash("sha256").update(absoluteUrl + key, "utf8").digest();
    let supplied: Buffer;
    try {
      supplied = Buffer.from(headerValue.trim(), "hex");
    } catch {
      return false;
    }
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  });
}

export async function POST(request: Request) {
  const browserExamKeys = (process.env.SEB_BROWSER_EXAM_KEYS ?? "")
    .split(",").map((key) => key.trim()).filter(Boolean);
  const configKeys = (process.env.SEB_CONFIG_KEYS ?? "")
    .split(",").map((key) => key.trim()).filter(Boolean);

  if (browserExamKeys.length === 0 && configKeys.length === 0) {
    return NextResponse.json(
      { verified: false, error: "Strict mode is not configured by the exam administrator yet." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const verified =
    matchesRequestHash(request.url, request.headers.get("x-safeexambrowser-requesthash"), browserExamKeys) ||
    matchesRequestHash(request.url, request.headers.get("x-safeexambrowser-configkeyhash"), configKeys);

  if (!verified) {
    return NextResponse.json(
      { verified: false, error: "Safe Exam Browser could not be verified. Launch the exam with the approved .seb configuration." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { verified: true, environment: "safe-exam-browser" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
