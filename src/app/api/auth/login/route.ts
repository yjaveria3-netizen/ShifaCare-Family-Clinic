import { NextRequest, NextResponse } from "next/server";
import { authenticateDemoUser } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
} from "@/lib/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password || email.length > 160 || password.length > 128) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email and password." },
        { status: 400 }
      );
    }

    const user = authenticateDemoUser(email, password);
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id);
    const response = NextResponse.json({ ok: true, user });
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to process sign-in request." },
      { status: 400 }
    );
  }
}
