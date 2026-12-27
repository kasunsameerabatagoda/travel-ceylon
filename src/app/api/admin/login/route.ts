import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import {
  buildSessionCookieAttributes,
  signSessionToken,
  verifyAdminCredentials,
} from "@/lib/auth";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIpFromRequest(request);
  const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const valid = verifyAdminCredentials(parsed.data.email, parsed.data.password);
  if (!valid) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  try {
    const token = signSessionToken(parsed.data.email);
    const response = NextResponse.json({ ok: true, email: parsed.data.email });
    response.cookies.set(buildSessionCookieAttributes(token));
    return response;
  } catch (err) {
    console.error("Login token error:", err);
    return NextResponse.json(
      { error: "Server authentication is not configured." },
      { status: 500 }
    );
  }
}
