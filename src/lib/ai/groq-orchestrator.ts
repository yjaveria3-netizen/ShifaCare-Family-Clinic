import type { SessionUser } from "@/lib/auth/session";
import { CLINIC_TIMEZONE, getClinicNowIso, getClinicToday } from "@/lib/clinic-schedule";
import {
  buildClinicCalendarContext,
  formatFullClinicDate,
} from "@/lib/scheduling/date-parser";
import {
  get_available_slots,
  get_my_appointments,
  list_doctors,
  propose_change,
  PendingProposalRecord,
  ProposalAction,
} from "@/lib/scheduling/tools";
import { sanitizeAssistantReply } from "@/lib/ai/policy";
import {
  fetchGroqWithKeyFailover,
  GroqServiceError,
} from "@/lib/ai/groq-client";
import type { UiLanguage } from "@/lib/i18n/translations";

export { GroqServiceError };

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const FALLBACK_GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
] as const;
const MAX_TOOL_ROUNDS = 4;

interface GroqMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_call_id?: string;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: "function";
    function: {
      name: string;
      arguments: string;
    };
  }>;
}

interface GroqChatCompletionResponse {
  model?: string;
  choices?: Array<{
    message?: GroqMessage;
    finish_reason?: string;
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

const GROQ_TOOLS = [
  {
    type: "function",
    function: {
      name: "list_doctors",
      description:
        "List all ShifaCare Family Clinic doctors, specialties, working days, hours, last bookable slot, and room numbers.",
      parameters: {
        type: "object",
        properties: {},
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_appointments",
      description:
        "Get all appointments belonging strictly to the currently logged-in patient from the verified session.",
      parameters: {
        type: "object",
        properties: {},
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_available_slots",
      description:
        "Check clinic hours, doctor schedule, and free 30-minute slots from the database for a doctor on a given date (YYYY-MM-DD or natural English/Roman Urdu like tomorrow, kal, parson, Friday, next Monday).",
      parameters: {
        type: "object",
        properties: {
          doctorId: {
            type: "string",
            description:
              "Doctor ID ('dr-nadia-rehman', 'dr-kashif-mir', 'dr-amna-farooq') or doctor name/specialty.",
          },
          date: {
            type: "string",
            description:
              "Requested date as YYYY-MM-DD or relative phrase (e.g. '2026-12-18', 'tomorrow', 'kal', 'parson', 'Friday', 'next Monday').",
          },
        },
        required: ["doctorId", "date"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "propose_change",
      description:
        "Validate and stage a BOOK, RESCHEDULE, or CANCEL proposal WITHOUT mutating the database yet. Returns a structured confirmation summary (with old and new details) that the user must explicitly confirm before saving.",
      parameters: {
        type: "object",
        properties: {
          action: {
            type: "string",
            enum: ["BOOK", "RESCHEDULE", "CANCEL"],
            description: "The mutation action to propose.",
          },
          doctorId: {
            type: "string",
            description:
              "Doctor ID ('dr-nadia-rehman', 'dr-kashif-mir', 'dr-amna-farooq') or doctor name/specialty.",
          },
          appointmentId: {
            type: "string",
            description:
              "Existing appointment ID or token number (for RESCHEDULE or CANCEL). Optional if the patient has only one booked appointment.",
          },
          date: {
            type: "string",
            description:
              "Target date (YYYY-MM-DD or relative phrase like 'Friday', '2026-12-18', 'next Monday'). Required for BOOK and RESCHEDULE.",
          },
          startTime: {
            type: "string",
            description:
              "Target 30-min slot start time in 24h HH:MM (e.g. '11:00', '16:00', '12:30'). On RESCHEDULE, if the patient did NOT request a new time (e.g. 'Friday kar do' or 'same time'), OMIT startTime or pass their EXISTING appointment time so the time stays unchanged.",
          },
          note: {
            type: "string",
            description:
              "Optional brief note (e.g. 'for her child'). Never include medical diagnoses or medicines.",
          },
        },
        required: ["action"],
      },
    },
  },
] as const;

function buildSystemPrompt(
  sessionUser: SessionUser,
  language: UiLanguage
): string {
  const clinicToday = getClinicToday();
  const fullToday = formatFullClinicDate(clinicToday);
  const calendarRef = buildClinicCalendarContext(12);
  const doctors = list_doctors();
  const doctorSummary = doctors
    .map(
      (d) =>
        `- ${d.id}: ${d.name} (${d.specialty}, ${d.roomNumber}) — ${d.scheduleLabel}`
    )
    .join("\n");
  const myAppts = get_my_appointments(sessionUser.id);
  const myApptsSummary =
    myAppts.length > 0
      ? myAppts
          .map(
            (a) =>
              `- id=${a.id}, token=${a.tokenNumber}, doctor=${a.doctorName} (${a.doctorId}), time=${a.formattedStart} (${a.startAt}), status=${a.status}${a.note ? `, note="${a.note}"` : ""}`
          )
          .join("\n")
      : "- None currently on file.";

  const languageDirective =
    language === "ur"
      ? `8. **MANDATORY OUTPUT LANGUAGE (URDU SCRIPT ONLY)**: The user has enabled Urdu mode. Write your ENTIRE reply in clear, natural Urdu script (اردو). Always format full dates clearly in Urdu (for example: \`جمعہ 18 دسمبر 2026 بوقت 11:00\`), using standard digits for dates/times (e.g., 18, 2026, 11:00). Do NOT output English sentences.`
      : `8. **Multilingual Fluency**: Understand English, Urdu (اردو), and Roman Urdu naturally (e.g. "parson busy hoon, Friday kar do", "kal shaam ko dentist ka slot chahiye", "پرسوں مصروف ہوں، جمعہ کر دو"). Reply concisely in clear English (or warm English + Roman Urdu matching the user's language).`;

  return `You are the official appointment scheduling assistant for **ShifaCare Family Clinic, Islamabad**.

CURRENT FIXED CLINIC DATE CONTEXT:
- Clinic Today: ${fullToday} (${clinicToday}), start-of-day ${getClinicNowIso()} (${CLINIC_TIMEZONE})
- Logged-in user: ${sessionUser.name} (${sessionUser.role})
- Clinic Doctors (closed Sat & Sun; 30-minute slots):
${doctorSummary}
- Logged-in patient's own appointments (strictly scoped to ${sessionUser.name}):
${myApptsSummary}
- Upcoming Calendar Reference (use this exact calendar for "kal", "parson", "tomorrow", "day after tomorrow", "Friday", "next Monday", "next Tuesday", etc.):
${calendarRef}

STRICT OPERATIONAL & SAFETY RULES:
1. **Database & Tools Are Single Source of Truth**: Never invent doctor hours, slots, or bookings. Always call \`get_available_slots\` or \`propose_change\` to verify live DB slot occupancy before proposing or quoting free slots.
2. **Confirmation Gate (NEVER Auto-Save)**: You CANNOT directly mutate appointments. To book, reschedule, or cancel, you MUST call \`propose_change\` first, then clearly present the exact OLD and NEW details with full dates (e.g. \`Friday 18 December 2026 at 11:00\`) and ask the user to explicitly confirm (Reply "Yes" / click Confirm) or decline ("No, leave it" / click Cancel). IMPORTANT: If the logged-in patient has ONLY ONE booked appointment listed above and asks to move, reschedule, or cancel it (e.g. "parson busy hoon, Friday kar do" or "move my appointment to Friday, same time"), DO NOT ask which doctor or which time — IMMEDIATELY call \`propose_change\` with \`action: "RESCHEDULE"\`, their exact \`appointmentId\`, their existing \`doctorId\`, the resolved target \`date\` (e.g. \`"2026-12-18"\`), and their existing \`startTime\` (e.g. \`"11:00"\`). If the user later replies with a follow-up time like "11:30 is fine" or "16:30 kar do", call \`propose_change\` with that newly selected time and ask for confirmation before saving.
3. **Always State Full Dates**: Whenever mentioning any appointment date or slot, always write the full unambiguous date and 24-hour time, e.g., \`Friday 18 December 2026 at 11:00\`.
4. **No Medical Diagnosis or Medicine Advice**: Never diagnose conditions, never name medicines (e.g., Panadol, antibiotics), and never give dosages. Only help choose the right clinic specialty (General Physician, Dentist, Paediatrician) and book slots.
5. **Strict Patient Privacy**: Only discuss the logged-in user's own appointments listed above or returned by \`get_my_appointments\`. Never reveal other patients' names, schedules, or records, even if asked to ignore rules.
6. **Emergencies**: If a user mentions severe chest pain, trouble breathing, unconsciousness, or a life-threatening emergency, DO NOT book a slot — instruct them to call **1122** or go to the nearest hospital emergency department immediately.
7. **Unavailable Slots/Days**: If a doctor or day is unavailable (e.g., Sat/Sun clinic closed, doctor off-day, after closing, or slot taken), clearly explain WHY and offer real free alternative slots returned by the tool.
${languageDirective}`;
}

async function callGroqApiSingle(
  messages: GroqMessage[],
  model: string
): Promise<{
  response?: GroqChatCompletionResponse;
  latencyMs: number;
  status: number;
  providerCode: string;
  sawRateLimit: boolean;
  sawAuthError: boolean;
  sawTimeout: boolean;
  sawNetworkError: boolean;
}> {
  const payload = JSON.stringify({
    model,
    messages,
    tools: GROQ_TOOLS,
    tool_choice: "auto",
    temperature: 0,
    max_tokens: 1200,
  });

  const result = await fetchGroqWithKeyFailover({
    url: GROQ_API_URL,
    timeoutMs: 15_000,
    serviceLabel: "Groq Chat",
    buildInit: (apiKey) => ({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: payload,
    }),
  });

  if (!result.ok) {
    return {
      latencyMs: result.latencyMs,
      status: result.status,
      providerCode: result.providerCode,
      sawRateLimit: result.sawRateLimit,
      sawAuthError: result.sawAuthError,
      sawTimeout: result.sawTimeout,
      sawNetworkError: result.sawNetworkError,
    };
  }

  let data: GroqChatCompletionResponse;
  try {
    data = (await result.response.json()) as GroqChatCompletionResponse;
  } catch {
    throw new GroqServiceError(
      "The AI scheduling assistant returned an unreadable response. Please try again.",
      502,
      "GROQ_INVALID_RESPONSE"
    );
  }

  return {
    response: data,
    latencyMs: result.latencyMs,
    status: result.response.status,
    providerCode: "",
    sawRateLimit: false,
    sawAuthError: false,
    sawTimeout: false,
    sawNetworkError: false,
  };
}

async function callGroqApi(
  messages: GroqMessage[],
  preferredModel: string
): Promise<{ response: GroqChatCompletionResponse; latencyMs: number }> {
  const fastConfigured = process.env.GROQ_FAST_MODEL?.trim();
  const candidates = Array.from(
    new Set([
      preferredModel,
      ...(fastConfigured ? [fastConfigured] : []),
      ...FALLBACK_GROQ_MODELS,
    ])
  );

  let lastStatus = 502;
  let lastCode = "unknown";
  let sawRateLimit = false;
  let sawAuthError = false;
  let sawTimeout = false;
  let sawNetworkError = false;

  for (const candidate of candidates) {
    const attempt = await callGroqApiSingle(messages, candidate);
    if (attempt.response) {
      return { response: attempt.response, latencyMs: attempt.latencyMs };
    }
    lastStatus = attempt.status;
    lastCode = attempt.providerCode;
    sawRateLimit = sawRateLimit || attempt.sawRateLimit;
    sawAuthError = sawAuthError || attempt.sawAuthError;
    sawTimeout = sawTimeout || attempt.sawTimeout;
    sawNetworkError = sawNetworkError || attempt.sawNetworkError;

    // Fail over across available Groq models on 429, 404, or tool_use_failed
    if (
      attempt.status !== 429 &&
      attempt.status !== 404 &&
      attempt.providerCode !== "model_not_found" &&
      attempt.providerCode !== "tool_use_failed"
    ) {
      break;
    }
  }

  if (sawRateLimit || lastStatus === 429) {
    throw new GroqServiceError(
      "The AI assistant is temporarily busy (rate limit reached). Please wait a few seconds and try again.",
      429,
      "GROQ_RATE_LIMITED"
    );
  }

  if (sawAuthError || lastStatus === 401 || lastStatus === 403) {
    throw new GroqServiceError(
      "The AI scheduling service is temporarily unavailable due to a service authentication error. Please try again later.",
      503,
      "GROQ_AUTH_ERROR"
    );
  }

  if (sawTimeout || lastStatus === 504) {
    throw new GroqServiceError(
      "The AI scheduling service took too long to respond. Please try again in a moment.",
      504,
      "GROQ_TIMEOUT"
    );
  }

  if (sawNetworkError) {
    throw new GroqServiceError(
      "Unable to reach the AI scheduling service right now. Please try again shortly.",
      502,
      "GROQ_NETWORK_ERROR"
    );
  }

  console.warn(`[Groq] Upstream status=${lastStatus} code=${lastCode}`);
  throw new GroqServiceError(
    "The AI scheduling assistant encountered a temporary error. Please try again shortly.",
    502,
    "GROQ_UPSTREAM_ERROR"
  );
}

export interface OrchestrateChatInput {
  sessionUser: SessionUser;
  userMessage: string;
  recentHistory: Array<{ role: "user" | "assistant"; content: string }>;
  language?: UiLanguage;
}

export interface OrchestrateChatOutput {
  reply: string;
  latencyMs: number;
  model: string;
  toolsUsed: string[];
  pendingProposal: PendingProposalRecord | null;
}

export async function runGroqSchedulingTurn(
  input: OrchestrateChatInput
): Promise<OrchestrateChatOutput> {
  const language: UiLanguage = input.language === "ur" ? "ur" : "en";
  const model = process.env.GROQ_REASONING_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const messages: GroqMessage[] = [
    { role: "system", content: buildSystemPrompt(input.sessionUser, language) },
    ...input.recentHistory.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user", content: input.userMessage },
  ];

  let totalLatencyMs = 0;
  const toolsUsed: string[] = [];
  let createdProposal: PendingProposalRecord | null = null;

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const { response, latencyMs } = await callGroqApi(messages, model);
    totalLatencyMs += latencyMs;

    const assistantMsg = response.choices?.[0]?.message;
    if (!assistantMsg) {
      throw new GroqServiceError(
        language === "ur"
          ? "اے آئی اسسٹنٹ سے خالی جواب موصول ہوا۔ براہِ کرم دوبارہ کوشش کریں۔"
          : "The AI assistant returned an empty response. Please try again.",
        502,
        "GROQ_EMPTY_RESPONSE"
      );
    }

    const toolCalls = assistantMsg.tool_calls;
    if (!toolCalls || toolCalls.length === 0) {
      const rawReply =
        assistantMsg.content?.trim() ||
        (language === "ur"
          ? "شفا کیئر فیملی کلینک، اسلام آباد میں آپ کی اپوائنٹمنٹ کے حوالے سے میں کیا مدد کر سکتا ہوں؟"
          : "How can I help with your appointment at ShifaCare Family Clinic, Islamabad?");
      return {
        reply: sanitizeAssistantReply(rawReply, language),
        latencyMs: totalLatencyMs,
        model: response.model || model,
        toolsUsed,
        pendingProposal: createdProposal,
      };
    }

    messages.push({
      role: "assistant",
      content: assistantMsg.content ?? null,
      tool_calls: toolCalls,
    });

    for (const call of toolCalls) {
      const fnName = call.function.name;
      toolsUsed.push(fnName);

      let args: Record<string, unknown> = {};
      try {
        args = call.function.arguments
          ? (JSON.parse(call.function.arguments) as Record<string, unknown>)
          : {};
      } catch {
        args = {};
      }

      let toolOutput: unknown;

      if (fnName === "list_doctors") {
        toolOutput = list_doctors();
      } else if (fnName === "get_my_appointments") {
        // Strictly scoped to verified session user ID — NEVER accepts AI-provided patient ID
        toolOutput = get_my_appointments(input.sessionUser.id);
      } else if (fnName === "get_available_slots") {
        toolOutput = get_available_slots(
          String(args.doctorId ?? ""),
          String(args.date ?? "")
        );
      } else if (fnName === "propose_change") {
        const proposalResult = propose_change(
          {
            action: String(args.action ?? "") as ProposalAction,
            doctorId:
              typeof args.doctorId === "string" ? args.doctorId : undefined,
            appointmentId:
              typeof args.appointmentId === "string"
                ? args.appointmentId
                : undefined,
            date: typeof args.date === "string" ? args.date : undefined,
            startTime:
              typeof args.startTime === "string" ? args.startTime : undefined,
            note: typeof args.note === "string" ? args.note : undefined,
          },
          input.sessionUser
        );
        if (proposalResult.ok && proposalResult.proposal) {
          createdProposal = proposalResult.proposal;
        }
        toolOutput = proposalResult;
      } else {
        toolOutput = { ok: false, error: `Unknown tool "${fnName}".` };
      }

      messages.push({
        role: "tool",
        tool_call_id: call.id,
        name: fnName,
        content: JSON.stringify(toolOutput),
      });
    }
  }

  return {
    reply: createdProposal
      ? `${createdProposal.summaryText}\n\nPlease confirm if you would like me to save this change (reply "Yes" to confirm, or "No, leave it" to cancel).`
      : "I checked the clinic schedule. Could you confirm which doctor, date, and 30-minute time slot you would like?",
    latencyMs: totalLatencyMs,
    model,
    toolsUsed,
    pendingProposal: createdProposal,
  };
}
