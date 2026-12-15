import {
  fetchGroqWithKeyFailover,
  GroqServiceError,
} from "@/lib/ai/groq-client";

const GROQ_TRANSCRIBE_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const DEFAULT_WHISPER_MODEL = "whisper-large-v3-turbo";
const FALLBACK_WHISPER_MODELS = [
  "whisper-large-v3-turbo",
  "whisper-large-v3",
] as const;

export const MAX_VOICE_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB
export const MIN_VOICE_AUDIO_BYTES = 256; // Guard against empty/silent stub uploads
export const MAX_TRANSCRIPT_LENGTH = 1000;

export type VoiceLanguageHint = "auto" | "en" | "ur";

/** Allowlist of supported audio MIME types (base type without codec parameters). */
const ALLOWED_AUDIO_MIME_TO_EXT: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "mp4",
  "audio/m4a": "m4a",
  "audio/x-m4a": "m4a",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/flac": "flac",
  "audio/aac": "aac",
};

const CLINIC_PROMPT_EN =
  "ShifaCare Family Clinic, Islamabad. Doctors: Dr. Nadia Rehman, Dr. Kashif Mir, Dr. Amna Farooq. Terms: appointment, reschedule, cancel, tomorrow, kal, parson, Friday, confirm.";

const CLINIC_PROMPT_UR =
  "شفاء کیئر فیملی کلینک اسلام آباد۔ ڈاکٹر نادیہ رحمان، ڈاکٹر کاشف میر، ڈاکٹر آمنہ فاروق۔ اپائنٹمنٹ، کل، پرسوں، جمعہ، کینسل، کنفرم۔";

export function normalizeAudioMimeType(rawMime: string | undefined): string {
  if (!rawMime) return "";
  return rawMime.split(";")[0].trim().toLowerCase();
}

export function getExtensionForAudioMime(mime: string): string | null {
  const base = normalizeAudioMimeType(mime);
  return ALLOWED_AUDIO_MIME_TO_EXT[base] ?? null;
}

export interface TranscribeVoiceInput {
  audioBytes: ArrayBuffer;
  mimeType: string;
  language: VoiceLanguageHint;
}

export interface TranscribeVoiceOutput {
  text: string;
  model: string;
  latencyMs: number;
}

async function callGroqTranscribeSingle(
  input: TranscribeVoiceInput,
  model: string,
  ext: string
): Promise<{
  text?: string;
  latencyMs: number;
  status: number;
  providerCode: string;
  sawRateLimit: boolean;
  sawAuthError: boolean;
  sawTimeout: boolean;
  sawNetworkError: boolean;
}> {
  const baseMime = normalizeAudioMimeType(input.mimeType);

  const result = await fetchGroqWithKeyFailover({
    url: GROQ_TRANSCRIBE_URL,
    timeoutMs: 20_000,
    serviceLabel: "Groq Whisper",
    buildInit: (apiKey) => {
      const formData = new FormData();
      const blob = new Blob([input.audioBytes], { type: baseMime });
      formData.append("file", blob, `voice-message.${ext}`);
      formData.append("model", model);
      formData.append("response_format", "json");
      formData.append("temperature", "0");

      if (input.language === "ur") {
        formData.append("language", "ur");
        formData.append("prompt", CLINIC_PROMPT_UR);
      } else {
        formData.append("prompt", CLINIC_PROMPT_EN);
      }

      return {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: formData,
      };
    },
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

  let data: { text?: unknown };
  try {
    data = (await result.response.json()) as { text?: unknown };
  } catch {
    throw new GroqServiceError(
      "Could not read the transcription response. Please try again.",
      502,
      "GROQ_INVALID_RESPONSE"
    );
  }

  const rawText = typeof data.text === "string" ? data.text.trim() : "";
  const cleaned = rawText.replace(/\s+/g, " ").slice(0, MAX_TRANSCRIPT_LENGTH);
  return {
    text: cleaned,
    latencyMs: result.latencyMs,
    status: result.response.status,
    providerCode: "",
    sawRateLimit: false,
    sawAuthError: false,
    sawTimeout: false,
    sawNetworkError: false,
  };
}

/**
 * Server-only Groq Whisper audio transcription helper.
 * Uses central primary -> secondary Groq API key failover strictly on the server.
 */
export async function transcribeVoiceAudio(
  input: TranscribeVoiceInput
): Promise<TranscribeVoiceOutput> {
  const ext = getExtensionForAudioMime(input.mimeType);
  if (!ext) {
    throw new GroqServiceError(
      "Unsupported audio format. Please record using your browser microphone.",
      400,
      "UNSUPPORTED_AUDIO_TYPE"
    );
  }

  if (input.audioBytes.byteLength < MIN_VOICE_AUDIO_BYTES) {
    throw new GroqServiceError(
      "Recording was too short to transcribe. Please speak for a moment and try again.",
      400,
      "AUDIO_TOO_SHORT"
    );
  }

  if (input.audioBytes.byteLength > MAX_VOICE_AUDIO_BYTES) {
    throw new GroqServiceError(
      "Voice message is too large (maximum 5 MB). Please record a shorter message.",
      413,
      "AUDIO_TOO_LARGE"
    );
  }

  const configuredModel = process.env.GROQ_WHISPER_MODEL?.trim();
  const candidates = Array.from(
    new Set([
      ...(configuredModel ? [configuredModel] : []),
      DEFAULT_WHISPER_MODEL,
      ...FALLBACK_WHISPER_MODELS,
    ])
  );

  let lastStatus = 502;
  let lastCode = "unknown";
  let sawRateLimit = false;
  let sawAuthError = false;
  let sawTimeout = false;
  let sawNetworkError = false;

  for (const candidate of candidates) {
    const attempt = await callGroqTranscribeSingle(input, candidate, ext);
    if (attempt.text !== undefined) {
      return {
        text: attempt.text,
        model: candidate,
        latencyMs: attempt.latencyMs,
      };
    }
    lastStatus = attempt.status;
    lastCode = attempt.providerCode;
    sawRateLimit = sawRateLimit || attempt.sawRateLimit;
    sawAuthError = sawAuthError || attempt.sawAuthError;
    sawTimeout = sawTimeout || attempt.sawTimeout;
    sawNetworkError = sawNetworkError || attempt.sawNetworkError;

    // Retry fallback model only on 429 or model_not_found
    if (
      attempt.status !== 429 &&
      attempt.status !== 404 &&
      attempt.providerCode !== "model_not_found"
    ) {
      break;
    }
  }

  if (sawRateLimit || lastStatus === 429) {
    throw new GroqServiceError(
      "Voice transcription is temporarily busy (rate limit reached). Please wait a few seconds and try again.",
      429,
      "GROQ_RATE_LIMITED"
    );
  }

  if (sawAuthError || lastStatus === 401 || lastStatus === 403) {
    throw new GroqServiceError(
      "Voice transcription service is temporarily unavailable. Please try again or type your message.",
      503,
      "GROQ_AUTH_ERROR"
    );
  }

  if (sawTimeout || lastStatus === 504) {
    throw new GroqServiceError(
      "Voice transcription took too long. Please try a shorter voice message or type your request.",
      504,
      "GROQ_TIMEOUT"
    );
  }

  if (sawNetworkError) {
    throw new GroqServiceError(
      "Unable to reach the voice transcription service right now. Please try again or type your message.",
      502,
      "GROQ_NETWORK_ERROR"
    );
  }

  console.warn(`[Groq Whisper] Upstream status=${lastStatus} code=${lastCode}`);
  throw new GroqServiceError(
    "Voice transcription failed temporarily. Please try again or type your message.",
    502,
    "GROQ_UPSTREAM_ERROR"
  );
}
