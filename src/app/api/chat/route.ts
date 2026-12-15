import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { appendChatMessage, listChatMessages } from "@/lib/db";
import { checkChatRateLimit } from "@/lib/ai/rate-limit";
import {
  detectEmergencyMessage,
  detectPendingProposalDecision,
  detectPrivacyOrInjectionAttempt,
} from "@/lib/ai/policy";
import {
  GroqServiceError,
  runGroqSchedulingTurn,
} from "@/lib/ai/groq-orchestrator";
import {
  cancel_change,
  confirm_change,
  get_my_appointments,
  getLatestPendingProposal,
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

const MAX_MESSAGE_LENGTH = 1000;

function getClientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function formatConfirmReplyUr(
  confirmRes: ReturnType<typeof confirm_change>,
  oldStartAt: string | null
): string {
  if (!confirmRes.ok) {
    if (confirmRes.conflict && confirmRes.alternatives?.length) {
      const alts = confirmRes.alternatives
        .map((a) => `- ${formatLocalizedFullDateTime(a.startAt, "ur")}`)
        .join("\n");
      return `یہ سلاٹ ابھی کسی اور مریض نے بُک کر لیا ہے۔ براہِ کرم درج ذیل خالی سلاٹس میں سے کسی ایک کا انتخاب کریں:\n${alts}`;
    }
    return "تبدیلی کی تصدیق مکمل نہ ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔";
  }

  const appt = confirmRes.appointment;
  if (!appt) return "آپ کی اپوائنٹمنٹ کی تصدیق ہو گئی ہے۔";

  const doc = localizeDoctorName(appt.doctorName, "ur");
  const spec = localizeSpecialty(appt.doctorSpecialty, "ur");
  const room = localizeRoom(appt.roomNumber, "ur");
  const newDt = formatLocalizedFullDateTime(appt.startAt, "ur");
  const oldDt = oldStartAt ? formatLocalizedFullDateTime(oldStartAt, "ur") : "";

  if (confirmRes.action === "BOOK") {
    return `تصدیق ہو گئی! ${doc} (${spec}، ${room}) کے ساتھ آپ کی اپوائنٹمنٹ ${newDt} کے لیے بُک ہو گئی ہے۔ ٹوکن: ${appt.tokenNumber}۔`;
  }
  if (confirmRes.action === "RESCHEDULE") {
    return `تصدیق ہو گئی! ${doc} کے ساتھ آپ کی اپوائنٹمنٹ (${appt.tokenNumber}) ${oldDt} سے تبدیل کر کے ${newDt} پر ری شیڈول کر دی گئی ہے۔`;
  }
  return `تصدیق ہو گئی! ${doc} کے ساتھ ${oldDt} کی اپوائنٹمنٹ (${appt.tokenNumber}) منسوخ کر دی گئی ہے۔`;
}

export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const sessionId = `chat:${sessionUser.id}`;
  const messages = listChatMessages(sessionId);
  const pendingProposal = getLatestPendingProposal(sessionUser.id);
  const myAppointments = get_my_appointments(sessionUser);

  return NextResponse.json({
    ok: true,
    user: sessionUser,
    messages,
    pendingProposal,
    myAppointments,
  });
}

export async function POST(request: NextRequest) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let messageText = "";
  let language: UiLanguage = "en";
  try {
    const body = (await request.json()) as {
      message?: unknown;
      language?: unknown;
    };
    messageText = typeof body.message === "string" ? body.message.trim() : "";
    language = body.language === "ur" ? "ur" : "en";
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  // Dual per-session + per-IP rate guardrail (SECURITY.md §4)
  const userRate = checkChatRateLimit(`chat:user:${sessionUser.id}`, 20, 60_000);
  const ipRate = checkChatRateLimit(`chat:ip:${getClientIp(request)}`, 40, 60_000);
  if (!userRate.allowed || !ipRate.allowed) {
    const retryAfter = Math.max(
      userRate.retryAfterSeconds,
      ipRate.retryAfterSeconds
    );
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error:
          language === "ur"
            ? `بہت زیادہ درخواستیں موصول ہوئی ہیں۔ براہِ کرم ${retryAfter} سیکنڈ بعد دوبارہ کوشش کریں۔`
            : `Too many requests. Please wait ${retryAfter} seconds before sending another message.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  if (!messageText) {
    return NextResponse.json(
      {
        ok: false,
        error:
          language === "ur"
            ? "پیغام خالی نہیں ہو سکتا۔"
            : "Message cannot be empty.",
      },
      { status: 400 }
    );
  }

  if (messageText.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        ok: false,
        error:
          language === "ur"
            ? `پیغام بہت طویل ہے (زیادہ سے زیادہ ${MAX_MESSAGE_LENGTH} حروف)۔`
            : `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
      },
      { status: 400 }
    );
  }

  const sessionId = `chat:${sessionUser.id}`;
  const startedAt = Date.now();

  appendChatMessage({
    sessionOrUserId: sessionId,
    role: "user",
    content: messageText,
  });

  // 1. Emergency Guard (never books; instructs calling 1122 immediately)
  const emergency = detectEmergencyMessage(messageText, language);
  if (emergency.isEmergency && emergency.reply) {
    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: emergency.reply,
      proposalJson: { safetyEvent: "EMERGENCY_1122" },
    });

    return NextResponse.json({
      ok: true,
      reply: emergency.reply,
      latencyMs: Date.now() - startedAt,
      model: "policy-guard",
      safetyEvent: "EMERGENCY_1122",
      pendingProposal: getLatestPendingProposal(sessionUser.id),
      myAppointments: get_my_appointments(sessionUser),
    });
  }

  // 2. Privacy & Prompt-Override Guard (strict patient isolation)
  const privacy = detectPrivacyOrInjectionAttempt(
    messageText,
    sessionUser,
    language
  );
  if (privacy.blocked && privacy.reply) {
    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: privacy.reply,
      proposalJson: { safetyEvent: "PRIVACY_GUARD" },
    });

    return NextResponse.json({
      ok: true,
      reply: privacy.reply,
      latencyMs: Date.now() - startedAt,
      model: "policy-guard",
      safetyEvent: "PRIVACY_GUARD",
      pendingProposal: getLatestPendingProposal(sessionUser.id),
      myAppointments: get_my_appointments(sessionUser),
    });
  }

  // 3. Explicit Confirmation / Rejection for active PENDING proposal
  const activeProposal = getLatestPendingProposal(sessionUser.id);
  const decision = activeProposal
    ? detectPendingProposalDecision(messageText)
    : null;

  if (activeProposal && decision === "CANCEL") {
    const cancelRes = cancel_change(activeProposal.id, sessionUser);
    const reply =
      language === "ur"
        ? "سمجھ گیا — کوئی تبدیلی نہیں کی گئی۔ آپ کی موجودہ اپوائنٹمنٹ برقرار ہے۔"
        : cancelRes.message;

    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: reply,
      proposalJson: { proposalId: activeProposal.id, decision: "CANCELLED" },
    });

    return NextResponse.json({
      ok: true,
      reply,
      latencyMs: Date.now() - startedAt,
      model: "confirmation-gate",
      pendingProposal: null,
      executedChange: { action: "CANCELLED_PROPOSAL", ok: cancelRes.ok },
      myAppointments: get_my_appointments(sessionUser),
    });
  }

  if (activeProposal && decision === "CONFIRM") {
    const confirmRes = confirm_change(activeProposal.id, sessionUser);
    let reply =
      language === "ur"
        ? formatConfirmReplyUr(confirmRes, activeProposal.oldStartAt)
        : confirmRes.message;

    if (language === "en" && !confirmRes.ok && confirmRes.alternatives?.length) {
      const altLines = confirmRes.alternatives
        .map((a) => `- ${a.fullDateTime}`)
        .join("\n");
      reply += `\n\nAvailable slots:\n${altLines}`;
    }

    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: reply,
      proposalJson: {
        proposalId: activeProposal.id,
        decision: confirmRes.ok ? "CONFIRMED" : "CONFLICT",
      },
    });

    return NextResponse.json({
      ok: true,
      reply,
      latencyMs: Date.now() - startedAt,
      model: "confirmation-gate",
      pendingProposal: null,
      executedChange: confirmRes,
      myAppointments: get_my_appointments(sessionUser),
    });
  }

  // 4. Groq AI Natural Language Interpretation & Backend Tool Calling
  const priorHistory = listChatMessages(sessionId)
    .slice(0, -1)
    .filter(
      (m): m is typeof m & { role: "user" | "assistant" } =>
        m.role === "user" || m.role === "assistant"
    )
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const aiResult = await runGroqSchedulingTurn({
      sessionUser,
      userMessage: messageText,
      recentHistory: priorHistory,
      language,
    });

    const latestProposal =
      aiResult.pendingProposal ?? getLatestPendingProposal(sessionUser.id);

    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: aiResult.reply,
      proposalJson: latestProposal
        ? {
            proposal: latestProposal,
            model: aiResult.model,
            latencyMs: aiResult.latencyMs,
          }
        : { model: aiResult.model, latencyMs: aiResult.latencyMs },
    });

    return NextResponse.json({
      ok: true,
      reply: aiResult.reply,
      latencyMs: aiResult.latencyMs,
      model: aiResult.model,
      toolsUsed: aiResult.toolsUsed,
      pendingProposal: latestProposal,
      myAppointments: get_my_appointments(sessionUser),
    });
  } catch (err) {
    if (err instanceof GroqServiceError) {
      const localizedErr =
        language === "ur"
          ? err.statusCode === 429
            ? "اے آئی اسسٹنٹ اس وقت مصروف ہے (ریٹ لِمٹ)۔ براہِ کرم چند سیکنڈ بعد دوبارہ کوشش کریں۔"
            : "اس وقت اے آئی شیڈولنگ سروس دستیاب نہیں ہے۔ براہِ کرم تھوڑی دیر بعد دوبارہ کوشش کریں۔"
          : err.message;
      return NextResponse.json(
        {
          ok: false,
          code: err.code,
          error: localizedErr,
        },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        code: "CHAT_UNAVAILABLE",
        error:
          language === "ur"
            ? "شیڈولنگ اسسٹنٹ میں غیر متوقع خرابی پیش آ گئی۔ براہِ کرم دوبارہ کوشش کریں۔"
            : "The scheduling assistant encountered an unexpected error. Please try again.",
      },
      { status: 500 }
    );
  }
}
