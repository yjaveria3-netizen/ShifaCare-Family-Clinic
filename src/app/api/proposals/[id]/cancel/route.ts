import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { appendChatMessage } from "@/lib/db";
import { cancel_change, get_my_appointments } from "@/lib/scheduling/tools";
import type { UiLanguage } from "@/lib/i18n/translations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let language: UiLanguage = "en";
  try {
    const body = (await request.json()) as { language?: unknown };
    if (body?.language === "ur") language = "ur";
  } catch {
    // Empty body is valid
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { ok: false, error: "Invalid proposal ID." },
      { status: 400 }
    );
  }

  const result = cancel_change(id, sessionUser);
  if (!result.ok) {
    const status = result.message.includes("not authorized") ? 403 : 400;
    return NextResponse.json(
      { ok: false, error: result.message },
      { status }
    );
  }

  const message =
    language === "ur"
      ? "سمجھ گیا — کوئی تبدیلی نہیں کی گئی۔ آپ کی موجودہ اپوائنٹمنٹ برقرار ہے۔"
      : result.message;

  appendChatMessage({
    sessionOrUserId: `chat:${sessionUser.id}`,
    role: "assistant",
    content: message,
    proposalJson: { proposalId: id, decision: "CANCELLED" },
  });

  return NextResponse.json({
    ok: true,
    message,
    myAppointments: get_my_appointments(sessionUser),
  });
}
