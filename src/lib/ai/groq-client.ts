/**
 * Server-only Groq HTTP client with automatic primary -> secondary API key failover.
 *
 * Security (SECURITY.md):
 * - Reads GROQ_API_KEY and GROQ_API_KEY_SECONDARY (or GROQ_API_KEY_FALLBACK) strictly on the server.
 * - Never exposes API keys, environment variable names, raw provider errors, or stack traces.
 */

export class GroqServiceError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = "GroqServiceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export type GroqKeySlot = "primary" | "secondary";

export interface ConfiguredGroqKey {
  slot: GroqKeySlot;
  apiKey: string;
}

const PLACEHOLDER_RE = /^(?:your[_-].*|replace[_-].*|changeme|placeholder|example)$/i;

function isUsableApiKey(raw: string | undefined): raw is string {
  const trimmed = raw?.trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_RE.test(trimmed)) return false;
  return true;
}

/**
 * Resolves configured server-side Groq API keys in priority order:
 * 1. GROQ_API_KEY (primary)
 * 2. GROQ_API_KEY_SECONDARY or GROQ_API_KEY_FALLBACK (secondary)
 *
 * Deduplicates identical keys and ignores placeholder values.
 */
export function getConfiguredGroqKeys(
  env: NodeJS.ProcessEnv = process.env
): ConfiguredGroqKey[] {
  const keys: ConfiguredGroqKey[] = [];

  const primary = env.GROQ_API_KEY?.trim();
  if (isUsableApiKey(primary)) {
    keys.push({ slot: "primary", apiKey: primary });
  }

  const secondaryRaw =
    env.GROQ_API_KEY_SECONDARY?.trim() || env.GROQ_API_KEY_FALLBACK?.trim();
  if (
    isUsableApiKey(secondaryRaw) &&
    !keys.some((k) => k.apiKey === secondaryRaw)
  ) {
    keys.push({ slot: "secondary", apiKey: secondaryRaw });
  }

  return keys;
}

/**
 * Determines whether a non-2xx Groq response should trigger automatic failover
 * to the secondary API key.
 *
 * Fails over on:
 * - 429 (rate limit / quota exceeded)
 * - 401 / 402 / 403 (key auth / quota / billing restriction)
 * - 5xx (transient upstream server errors)
 * - provider codes explicitly indicating rate limit or quota exhaustion
 */
export function shouldFailoverToSecondaryKey(
  status: number,
  providerCode: string
): boolean {
  if (
    status === 429 ||
    status === 401 ||
    status === 402 ||
    status === 403 ||
    status >= 500
  ) {
    return true;
  }
  const normalized = providerCode.toLowerCase();
  return (
    normalized.includes("rate_limit") ||
    normalized.includes("quota") ||
    normalized.includes("insufficient_quota")
  );
}

export interface GroqFailoverFetchOptions {
  url: string;
  /** Called per attempt so fresh headers/FormData bodies are produced for retries. */
  buildInit: (apiKey: string) => Omit<RequestInit, "signal">;
  timeoutMs?: number;
  serviceLabel?: string;
  /** Optional dependency injection for tests. */
  fetchImpl?: typeof fetch;
  /** Optional env injection for tests. */
  env?: NodeJS.ProcessEnv;
}

export interface GroqFailoverSuccess {
  ok: true;
  response: Response;
  latencyMs: number;
  keySlot: GroqKeySlot;
  failedOver: boolean;
  attempts: number;
}

export interface GroqFailoverFailure {
  ok: false;
  status: number;
  providerCode: string;
  latencyMs: number;
  keySlot: GroqKeySlot;
  failedOver: boolean;
  attempts: number;
  sawRateLimit: boolean;
  sawAuthError: boolean;
  sawTimeout: boolean;
  sawNetworkError: boolean;
}

export type GroqFailoverResult = GroqFailoverSuccess | GroqFailoverFailure;

/**
 * Executes a Groq HTTP request trying the primary API key first and
 * automatically retrying once with the secondary key on rate-limit, quota,
 * auth, 5xx, or transient network/timeout failures.
 */
export async function fetchGroqWithKeyFailover(
  options: GroqFailoverFetchOptions
): Promise<GroqFailoverResult> {
  const {
    url,
    buildInit,
    timeoutMs = 15_000,
    serviceLabel = "Groq",
    fetchImpl = fetch,
    env = process.env,
  } = options;

  const keys = getConfiguredGroqKeys(env);
  if (keys.length === 0) {
    throw new GroqServiceError(
      "The AI service is not configured yet. Please contact the clinic administrator.",
      503,
      "GROQ_NOT_CONFIGURED"
    );
  }

  let totalLatencyMs = 0;
  let attempts = 0;
  let lastStatus = 502;
  let lastProviderCode = "unknown";
  let lastSlot: GroqKeySlot = keys[0].slot;
  let sawRateLimit = false;
  let sawAuthError = false;
  let sawTimeout = false;
  let sawNetworkError = false;

  for (let i = 0; i < keys.length; i++) {
    const currentKey = keys[i];
    const hasNextKey = i + 1 < keys.length;
    const startedAt = Date.now();
    attempts += 1;
    lastSlot = currentKey.slot;

    let res: Response;
    try {
      const init = buildInit(currentKey.apiKey);
      res = await fetchImpl(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      totalLatencyMs += Date.now() - startedAt;
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");
      if (isTimeout) {
        sawTimeout = true;
        lastStatus = 504;
        lastProviderCode = "timeout";
      } else {
        sawNetworkError = true;
        lastStatus = 502;
        lastProviderCode = "network_error";
      }

      if (hasNextKey) {
        console.warn(
          `[${serviceLabel}] ${currentKey.slot} key hit transient ${lastProviderCode}; failing over to ${keys[i + 1].slot} key.`
        );
        continue;
      }
      break;
    }

    totalLatencyMs += Date.now() - startedAt;

    if (res.ok) {
      return {
        ok: true,
        response: res,
        latencyMs: totalLatencyMs,
        keySlot: currentKey.slot,
        failedOver: i > 0,
        attempts,
      };
    }

    let providerCode = res.status === 429 ? "rate_limit_exceeded" : "unknown";
    try {
      const errBody = (await res.json()) as {
        error?: { code?: string; type?: string };
      };
      providerCode = errBody.error?.code || errBody.error?.type || providerCode;
    } catch {
      // Ignore unparseable provider error bodies; never propagate raw bodies
    }

    lastStatus = res.status;
    lastProviderCode = providerCode;
    if (res.status === 429 || providerCode.toLowerCase().includes("rate_limit")) {
      sawRateLimit = true;
    }
    if (res.status === 401 || res.status === 403) {
      sawAuthError = true;
    }

    if (hasNextKey && shouldFailoverToSecondaryKey(res.status, providerCode)) {
      console.warn(
        `[${serviceLabel}] ${currentKey.slot} key failed (status=${res.status}); failing over to ${keys[i + 1].slot} key.`
      );
      continue;
    }

    break;
  }

  return {
    ok: false,
    status: lastStatus,
    providerCode: lastProviderCode,
    latencyMs: totalLatencyMs,
    keySlot: lastSlot,
    failedOver: attempts > 1,
    attempts,
    sawRateLimit,
    sawAuthError,
    sawTimeout,
    sawNetworkError,
  };
}
