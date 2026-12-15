import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { checkChatRateLimit } from "@/lib/ai/rate-limit";
import { GroqServiceError } from "@/lib/ai/groq-orchestrator";
import {
  getExtensionForAudioMime,
  MAX_VOICE_AUDIO_BYTES,
  MIN_VOICE_AUDIO_BYTES,
  normalizeAudioMimeType,
  transcribeVoiceAudio,
  type VoiceLanguageHint,
} from "@/lib/ai/groq-transcribe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MULTIPART_CONTENT_LENGTH = MAX_VOICE_AUDIO_BYTES + 256 * 1024;

function getClientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function parseLanguageHint(raw: unknown): VoiceLanguageHint {
  if (typeof raw !== "string") return "auto";
  const value = raw.trim().toLowerCase();
  if (value === "ur" || value === "en" || value === "auto") {
    return value;
  }
  return "auto";
}

export async function POST(request: NextRequest) {
  // 1. Strict server-side session authentication (SECURITY.md §2)
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  // 2. Dual per-session + per-IP rate guardrails (SECURITY.md §4)
  const userRate = checkChatRateLimit(
    `voice:user:${sessionUser.id}`,
    12,
    60_000
  );
  const ipRate = checkChatRateLimit(
    `voice:ip:${getClientIp(request)}`,
    24,
    60_000
  );
  if (!userRate.allowed || !ipRate.allowed) {
    const retryAfter = Math.max(
      userRate.retryAfterSeconds,
      ipRate.retryAfterSeconds
    );
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error: `Too many voice requests. Please wait ${retryAfter} seconds before recording again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  // 3. Validate Content-Type and Content-Length before reading payload
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json(
      { ok: false, error: "Expected multipart/form-data audio upload." },
      { status: 400 }
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > MAX_MULTIPART_CONTENT_LENGTH
    ) {
      return NextResponse.json(
        {
          ok: false,
          code: "AUDIO_TOO_LARGE",
          error: "Voice message exceeds the 5 MB limit. Please record a shorter clip.",
        },
        { status: 413 }
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid audio upload payload." },
      { status: 400 }
    );
  }

  const audioField = formData.get("audio");
  if (!(audioField instanceof Blob)) {
    return NextResponse.json(
      { ok: false, error: "Missing audio file in request." },
      { status: 400 }
    );
  }

  // 4. Validate file size and MIME type strictly on server
  if (audioField.size < MIN_VOICE_AUDIO_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: "AUDIO_TOO_SHORT",
        error: "Recording was too short. Please speak clearly and try again.",
      },
      { status: 400 }
    );
  }

  if (audioField.size > MAX_VOICE_AUDIO_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: "AUDIO_TOO_LARGE",
        error: "Voice message exceeds the 5 MB limit. Please record a shorter clip.",
      },
      { status: 413 }
    );
  }

  const mimeType = normalizeAudioMimeType(audioField.type);
  if (!mimeType || !getExtensionForAudioMime(mimeType)) {
    return NextResponse.json(
      {
        ok: false,
        code: "UNSUPPORTED_AUDIO_TYPE",
        error: "Unsupported audio file type. Allowed formats: WebM, OGG, MP4/M4A, MP3, WAV, FLAC, AAC.",
      },
      { status: 400 }
    );
  }

  const language = parseLanguageHint(formData.get("language"));

  try {
    const audioBytes = await audioField.arrayBuffer();
    const result = await transcribeVoiceAudio({
      audioBytes,
      mimeType,
      language,
    });

    if (!result.text) {
      return NextResponse.json(
        {
          ok: false,
          code: "EMPTY_TRANSCRIPT",
          error:
            "No speech was detected in your recording. Please try speaking closer to the microphone.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      ok: true,
      text: result.text,
      language,
      model: result.model,
      latencyMs: result.latencyMs,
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
        code: "TRANSCRIPTION_FAILED",
        error:
          "Voice transcription could not be completed right now. Please try again or type your message.",
      },
      { status: 500 }
    );
  }
}
