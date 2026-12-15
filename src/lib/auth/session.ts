import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ensureDatabaseSeeded, DbUserRole } from "@/lib/db/seed";

export const SESSION_COOKIE_NAME = "shifacare_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: DbUserRole;
}

interface SignedSessionPayload {
  uid: string;
  exp: number;
}

function getSigningSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable must be configured.");
  }
  return "shifacare-local-dev-fallback-secret-key";
}

function signData(data: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
}

export function createSessionToken(userId: string): string {
  const payload: SignedSessionPayload = {
    uid: userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signData(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SignedSessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  const expectedSig = signData(encoded);

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedSessionPayload;
    if (!parsed.uid || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

/**
 * Resolves the currently authenticated user strictly from the verified HttpOnly
 * session cookie + live database record. Never trusts client request bodies.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  const db = ensureDatabaseSeeded();
  const row = db
    .prepare("SELECT id, email, name, role FROM users WHERE id = ?")
    .get(payload.uid) as SessionUser | undefined;

  if (!row) return null;

  // Return a plain object (node:sqlite rows have a null prototype, which RSC rejects)
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
}
