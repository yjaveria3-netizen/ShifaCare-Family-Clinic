import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { appendChatMessage } from "@/lib/db";
import {
  confirm_change,
  get_my_appointments,
  getPendingProposalById,
} from "@/lib/scheduling/tools";
import {
  formatLocalizedFullDateTime,
  localizeDoctorName,
  localizeRoom,
  localizeSpecialty,
  UiLanguage,
} from "@/lib/i18n/translations";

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

  const beforeProposal = getPendingProposalById(id);
  const result = confirm_change(id, sessionUser);

  if (!result.ok) {
    const status = result.conflict
      ? 409
      : result.message.includes("not authorized")
        ? 403
        : 400;
    const errorMsg =
      language === "ur" && result.conflict
        ? "یہ سلاٹ ابھی کسی اور مریض نے بُک کر لیا ہے۔ براہِ کرم دستیاب متبادل سلاٹس میں سے انتخاب کریں۔"
        : result.message;
    return NextResponse.json(
      {
        ok: false,
        error: errorMsg,
        conflict: result.conflict ?? false,
        alternatives: result.alternatives ?? [],
      },
      { status }
    );
  }

  let message = result.message;
  if (language === "ur" && result.appointment) {
    const a = result.appointment;
    const doc = localizeDoctorName(a.doctorName, "ur");
    const spec = localizeSpecialty(a.doctorSpecialty, "ur");
    const room = localizeRoom(a.roomNumber, "ur");
    const newDt = formatLocalizedFullDateTime(a.startAt, "ur");
    const oldDt = beforeProposal?.oldStartAt
      ? formatLocalizedFullDateTime(beforeProposal.oldStartAt, "ur")
      : "";
    if (result.action === "BOOK") {
      message = `تصدیق ہو گئی! ${doc} (${spec}، ${room}) کے ساتھ آپ کی اپوائنٹمنٹ ${newDt} کے لیے بُک ہو گئی ہے۔ ٹوکن: ${a.tokenNumber}۔`;
    } else if (result.action === "RESCHEDULE") {
      message = `تصدیق ہو گئی! ${doc} کے ساتھ آپ کی اپوائنٹمنٹ (${a.tokenNumber}) ${oldDt} سے تبدیل کر کے ${newDt} پر ری شیڈول کر دی گئی ہے۔`;
    } else {
      message = `تصدیق ہو گئی! ${doc} کے ساتھ ${oldDt} کی اپوائنٹمنٹ (${a.tokenNumber}) منسوخ کر دی گئی ہے۔`;
    }
  }

  appendChatMessage({
    sessionOrUserId: `chat:${sessionUser.id}`,
    role: "assistant",
    content: message,
    proposalJson: { proposalId: id, decision: "CONFIRMED" },
  });

  return NextResponse.json({
    ok: true,
    action: result.action,
    message,
    appointment: result.appointment,
    myAppointments: get_my_appointments(sessionUser),
  });
}
