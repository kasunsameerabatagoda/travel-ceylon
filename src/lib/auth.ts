import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "st_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Safe dev-only defaults so local verification works immediately without manual setup.
// In NODE_ENV=production, explicit env vars MUST be set.
const DEV_FALLBACK_EMAIL = "kasunsameera39@gmail.com";
const DEV_FALLBACK_PASSWORD = "SerendibAdmin!2026";
const DEV_FALLBACK_SECRET = "dev-only-serendib-trails-local-secret-change-in-prod";

export interface AdminSession {
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable must be set in production.");
  }
  return DEV_FALLBACK_SECRET;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const expected = Buffer.from(keyHex, "hex");
    const derived = scryptSync(password, salt, expected.length);
    if (expected.length !== derived.length) return false;
    return timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const configuredEmail = (
    process.env.ADMIN_EMAIL?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : DEV_FALLBACK_EMAIL)
  ).toLowerCase();

  if (!configuredEmail || normalizedEmail !== configuredEmail) {
    return false;
  }

  const storedHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (storedHash) {
    return verifyPassword(password, storedHash);
  }

  const plainEnv = process.env.ADMIN_PASSWORD?.trim();
  if (plainEnv) {
    const a = Buffer.from(password);
    const b = Buffer.from(plainEnv);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  if (process.env.NODE_ENV === "production") {
    return false;
  }

  const a = Buffer.from(password);
  const b = Buffer.from(DEV_FALLBACK_PASSWORD);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function signSessionToken(
  email: string,
  secret: string = getSessionSecret(),
  ttlMs: number = SESSION_TTL_MS
): string {
  const payload: AdminSession = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  secret: string = getSessionSecret()
): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = createHmac("sha256", secret)
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (!payload.email || typeof payload.exp !== "number") return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  try {
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export function buildSessionCookieAttributes(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
