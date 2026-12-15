"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type VoicePhase = "idle" | "recording" | "transcribing";

export interface VoiceNotice {
  kind: "info" | "warning" | "error";
  en: string;
  ur: string;
}

export const MAX_RECORDING_SECONDS = 60;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const PREFERRED_RECORDING_MIMES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
  "audio/ogg",
] as const;

function selectRecordingMimeType(): string {
  if (
    typeof MediaRecorder === "undefined" ||
    typeof MediaRecorder.isTypeSupported !== "function"
  ) {
    return "";
  }
  for (const mime of PREFERRED_RECORDING_MIMES) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as WindowWithSpeechRecognition;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function formatVoiceDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export interface UseVoiceMessageOptions {
  urduMode: boolean;
  onTranscript: (text: string) => void;
}

export function useVoiceMessage({
  urduMode,
  onTranscript,
}: UseVoiceMessageOptions) {
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [notice, setNotice] = useState<VoiceNotice | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const discardOnStopRef = useRef(false);
  const urduModeRef = useRef(urduMode);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    urduModeRef.current = urduMode;
  }, [urduMode]);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopMediaTracks = useCallback(() => {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }, []);

  const dismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const uploadAndTranscribe = useCallback(async (audioBlob: Blob) => {
    const isUr = urduModeRef.current;

    if (audioBlob.size < 256) {
      setPhase("idle");
      setNotice({
        kind: "warning",
        en: "Recording was too short. Please speak clearly and try again.",
        ur: "ریکارڈنگ بہت مختصر تھی۔ براہِ کرم واضح بول کر دوبارہ کوشش کریں۔",
      });
      return;
    }

    setPhase("transcribing");

    try {
      const mimeType = (audioBlob.type || "audio/webm").split(";")[0].trim();
      const ext = mimeType.includes("mp4")
        ? "mp4"
        : mimeType.includes("ogg")
          ? "ogg"
          : "webm";

      const formData = new FormData();
      formData.append("audio", audioBlob, `voice-message.${ext}`);
      formData.append("language", isUr ? "ur" : "auto");

      const res = await fetch("/api/chat/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        ok: boolean;
        text?: string;
        code?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.text) {
        const enMessage =
          data.error ||
          "Voice transcription could not be completed. Please try again or type your message.";

        let urMessage =
          "آواز کو تحریر میں تبدیل نہیں کیا جا سکا۔ براہِ کرم دوبارہ کوشش کریں یا نیچے ٹائپ کریں۔";

        if (res.status === 401) {
          urMessage = "وائس میسج کے لیے دوبارہ سائن اِن کریں۔";
        } else if (res.status === 429) {
          urMessage =
            "بہت زیادہ وائس درخواستیں بھیجی گئیں۔ براہِ کرم چند سیکنڈ بعد دوبارہ کوشش کریں۔";
        } else if (data.code === "EMPTY_TRANSCRIPT") {
          urMessage =
            "ریکارڈنگ میں آواز واضح نہیں تھی۔ مائیکروفون کے قریب بول کر دوبارہ کوشش کریں۔";
        } else if (data.code === "GROQ_NOT_CONFIGURED") {
          urMessage =
            "وائس ٹرانسکرپشن سروس ابھی کنفیگر نہیں ہے۔ براہِ کرم نیچے اپنا پیغام ٹائپ کریں۔";
        }

        setNotice({ kind: "error", en: enMessage, ur: urMessage });
        return;
      }

      onTranscriptRef.current(data.text);
      setNotice({
        kind: "info",
        en: "Voice converted to text — review or edit below, then press Send.",
        ur: "آواز تحریر میں بدل گئی ہے — بھیجنے سے پہلے نیچے چیک یا ترمیم کر لیں۔",
      });
    } catch {
      setNotice({
        kind: "error",
        en: "Could not reach the voice transcription service. Please check your connection or type below.",
        ur: "وائس سروس سے رابطہ نہیں ہو سکا۔ براہِ کرم اپنا پیغام نیچے ٹائپ کریں۔",
      });
    } finally {
      setPhase("idle");
      setElapsedSeconds(0);
    }
  }, []);

  const stopRecording = useCallback(() => {
    clearTimer();

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      discardOnStopRef.current = false;
      mediaRecorderRef.current.stop();
      return;
    }

    if (speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setPhase("idle");
      setElapsedSeconds(0);
    }
  }, [clearTimer]);

  const cancelRecording = useCallback(() => {
    clearTimer();
    discardOnStopRef.current = true;

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    stopMediaTracks();

    if (speechRecRef.current) {
      speechRecRef.current.abort();
      speechRecRef.current = null;
    }

    chunksRef.current = [];
    setPhase("idle");
    setElapsedSeconds(0);
    setNotice(null);
  }, [clearTimer, stopMediaTracks]);

  const startRecording = useCallback(async () => {
    if (phase !== "idle") return;

    const isUr = urduModeRef.current;
    setNotice(null);
    setElapsedSeconds(0);
    discardOnStopRef.current = false;

    const supportsMediaRecorder =
      typeof window !== "undefined" &&
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    // Primary path: MediaRecorder -> protected server-side Groq Whisper route
    if (supportsMediaRecorder) {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        const errName = err instanceof Error ? err.name : "";
        if (
          errName === "NotAllowedError" ||
          errName === "PermissionDeniedError" ||
          errName === "SecurityError"
        ) {
          setNotice({
            kind: "error",
            en: "Microphone permission was blocked. Allow microphone access in your browser settings or type your message below.",
            ur: "مائیکروفون کی اجازت روک دی گئی ہے۔ براؤزر سیٹنگز میں مائیکروفون کی اجازت دیں یا نیچے اپنا پیغام ٹائپ کریں۔",
          });
        } else if (
          errName === "NotFoundError" ||
          errName === "DevicesNotFoundError"
        ) {
          setNotice({
            kind: "warning",
            en: "No microphone was detected on this device. You can type your message in English, Urdu, or Roman Urdu below.",
            ur: "اس ڈیوائس پر کوئی مائیکروفون نہیں ملا۔ آپ نیچے اپنا پیغام ٹائپ کر سکتے ہیں۔",
          });
        } else {
          setNotice({
            kind: "error",
            en: "Could not access your microphone. Please check your device settings or type your message below.",
            ur: "مائیکروفون شروع نہیں ہو سکا۔ ممکن ہے یہ کسی اور ایپ میں استعمال ہو رہا ہو — براہِ کرم نیچے ٹائپ کریں۔",
          });
        }
        return;
      }

      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const selectedMime = selectRecordingMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = selectedMime
          ? new MediaRecorder(stream, { mimeType: selectedMime })
          : new MediaRecorder(stream);
      } catch {
        stopMediaTracks();
        setNotice({
          kind: "warning",
          en: "Audio recording is not supported in this browser. You can type in English, Urdu, or Roman Urdu below.",
          ur: "یہ براؤزر آڈیو ریکارڈنگ سپورٹ نہیں کرتا۔ براہِ کرم نیچے انگریزی، اردو یا رومن اردو میں ٹائپ کریں۔",
        });
        return;
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        clearTimer();
        stopMediaTracks();
        const wasDiscarded = discardOnStopRef.current;
        const mime = recorder.mimeType || selectedMime || "audio/webm";
        const recordedChunks = chunksRef.current;
        chunksRef.current = [];
        mediaRecorderRef.current = null;

        if (wasDiscarded) {
          setPhase("idle");
          setElapsedSeconds(0);
          return;
        }

        const blob = new Blob(recordedChunks, { type: mime });
        void uploadAndTranscribe(blob);
      };

      recorder.onerror = () => {
        clearTimer();
        stopMediaTracks();
        mediaRecorderRef.current = null;
        chunksRef.current = [];
        setPhase("idle");
        setElapsedSeconds(0);
        setNotice({
          kind: "error",
          en: "An error occurred while recording audio. Please try again or type your message below.",
          ur: "ریکارڈنگ کے دوران خرابی پیش آئی۔ دوبارہ کوشش کریں یا نیچے ٹائپ کریں۔",
        });
      };

      recorder.start(250);
      setPhase("recording");

      const startedAt = Date.now();
      timerRef.current = setInterval(() => {
        const secs = Math.floor((Date.now() - startedAt) / 1000);
        setElapsedSeconds(secs);
        if (secs >= MAX_RECORDING_SECONDS) {
          if (
            mediaRecorderRef.current &&
            mediaRecorderRef.current.state !== "inactive"
          ) {
            discardOnStopRef.current = false;
            mediaRecorderRef.current.stop();
          }
        }
      }, 250);
      return;
    }

    // Secondary fallback: Browser Web Speech API when MediaRecorder is unavailable
    const SpeechRecCtor = getSpeechRecognitionCtor();
    if (SpeechRecCtor) {
      try {
        const rec = new SpeechRecCtor();
        rec.lang = isUr ? "ur-PK" : "en-US";
        rec.interimResults = false;
        rec.continuous = false;
        rec.maxAlternatives = 1;

        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
          if (transcript) {
            onTranscriptRef.current(transcript);
            setNotice({
              kind: "info",
              en: "Voice converted to text — review or edit below, then press Send.",
              ur: "آواز تحریر میں بدل گئی ہے — بھیجنے سے پہلے نیچے چیک یا ترمیم کر لیں۔",
            });
          }
        };

        rec.onerror = (event) => {
          clearTimer();
          setPhase("idle");
          setElapsedSeconds(0);
          const blocked =
            event.error === "not-allowed" ||
            event.error === "service-not-allowed";
          setNotice({
            kind: blocked ? "error" : "warning",
            en: blocked
              ? "Microphone permission was blocked. Allow microphone access in your browser settings or type below."
              : "Speech recognition could not capture your message. Please try again or type below.",
            ur: blocked
              ? "مائیکروفون کی اجازت روک دی گئی ہے۔ براؤزر سیٹنگز میں مائیکروفون کی اجازت دیں یا نیچے ٹائپ کریں۔"
              : "آواز کی شناخت مکمل نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں یا نیچے ٹائپ کریں۔",
          });
        };

        rec.onend = () => {
          clearTimer();
          speechRecRef.current = null;
          setPhase("idle");
          setElapsedSeconds(0);
        };

        speechRecRef.current = rec;
        rec.start();
        setPhase("recording");
        const startedAt = Date.now();
        timerRef.current = setInterval(() => {
          const secs = Math.floor((Date.now() - startedAt) / 1000);
          setElapsedSeconds(secs);
          if (secs >= MAX_RECORDING_SECONDS) {
            rec.stop();
          }
        }, 250);
        return;
      } catch {
        // Fall through to graceful unsupported notice
      }
    }

    // Graceful fallback when neither MediaRecorder nor Web Speech API is supported
    setNotice({
      kind: "warning",
      en: "Voice recording is not supported in this browser. You can type your message in English, Urdu, or Roman Urdu below.",
      ur: "یہ براؤزر وائس ریکارڈنگ یا اسپیچ سپورٹ فراہم نہیں کرتا۔ براہِ کرم نیچے انگریزی، اردو یا رومن اردو میں ٹائپ کریں۔",
    });
  }, [clearTimer, phase, stopMediaTracks, uploadAndTranscribe]);

  const toggleRecording = useCallback(() => {
    if (phase === "recording") {
      stopRecording();
    } else if (phase === "idle") {
      void startRecording();
    }
  }, [phase, startRecording, stopRecording]);

  // Ensure microphone stream & timers are always released on unmount
  useEffect(() => {
    return () => {
      clearTimer();
      discardOnStopRef.current = true;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
      stopMediaTracks();
      if (speechRecRef.current) {
        speechRecRef.current.abort();
      }
    };
  }, [clearTimer, stopMediaTracks]);

  return {
    phase,
    elapsedSeconds,
    notice,
    toggleRecording,
    stopRecording,
    cancelRecording,
    dismissNotice,
  };
}
