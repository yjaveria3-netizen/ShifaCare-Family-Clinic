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

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 1000;

function getClientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "local";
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
        error: `Too many requests. Please wait ${retryAfter} seconds before sending another message.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  let messageText = "";
  try {
    const body = (await request.json()) as { message?: unknown };
    messageText = typeof body.message === "string" ? body.message.trim() : "";
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!messageText) {
    return NextResponse.json(
      { ok: false, error: "Message cannot be empty." },
      { status: 400 }
    );
  }

  if (messageText.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        ok: false,
        error: `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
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
  const emergency = detectEmergencyMessage(messageText);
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
  const privacy = detectPrivacyOrInjectionAttempt(messageText, sessionUser);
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
    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: cancelRes.message,
      proposalJson: { proposalId: activeProposal.id, decision: "CANCELLED" },
    });

    return NextResponse.json({
      ok: true,
      reply: cancelRes.message,
      latencyMs: Date.now() - startedAt,
      model: "confirmation-gate",
      pendingProposal: null,
      executedChange: { action: "CANCELLED_PROPOSAL", ok: cancelRes.ok },
      myAppointments: get_my_appointments(sessionUser),
    });
  }

  if (activeProposal && decision === "CONFIRM") {
    const confirmRes = confirm_change(activeProposal.id, sessionUser);
    let reply = confirmRes.message;
    if (!confirmRes.ok && confirmRes.alternatives?.length) {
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
    });

    const latestProposal =
      aiResult.pendingProposal ?? getLatestPendingProposal(sessionUser.id);

    appendChatMessage({
      sessionOrUserId: sessionId,
      role: "assistant",
      content: aiResult.reply,
      proposalJson: latestProposal
        ? { proposal: latestProposal, model: aiResult.model, latencyMs: aiResult.latencyMs }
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
      return NextResponse.json(
        {
          ok: false,
          code: err.code,
          error: err.message,
        },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        code: "CHAT_UNAVAILABLE",
        error:
          "The scheduling assistant encountered an unexpected error. Please try again.",
      },
      { status: 500 }
    );
  }
}
