import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "northstar_seb_session";
const SESSION_TTL_SECONDS = 8 * 60 * 60;

type SessionPayload = { aud: "northstar-strict-exam"; iat: number; exp: number };

function secret(): string {
  const value = process.env.SEB_SESSION_SECRET ?? "";
  if (value.length < 32) throw new Error("SEB_SESSION_SECRET must contain at least 32 characters.");
  return value;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSebSession(): { token: string; maxAge: number } {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = { aud: "northstar-strict-exam", iat: now, exp: now + SESSION_TTL_SECONDS };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return { token: encoded + "." + sign(encoded), maxAge: SESSION_TTL_SECONDS };
}

export function verifySebSession(token: string | undefined): boolean {
  if (!token) return false;
  const [encoded, supplied, extra] = token.split(".");
  if (!encoded || !supplied || extra) return false;
  let expected: string;
  try { expected = sign(encoded); } catch { return false; }
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    return payload.aud === "northstar-strict-exam" && Number.isInteger(payload.iat) && Number.isInteger(payload.exp) && payload.iat <= now + 30 && payload.exp > now && payload.exp - payload.iat <= SESSION_TTL_SECONDS;
  } catch {
    return false;
  }
}

export const SEB_SESSION_COOKIE = COOKIE_NAME;
