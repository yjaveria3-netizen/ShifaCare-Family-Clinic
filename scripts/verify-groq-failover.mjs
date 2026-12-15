/**
 * Automated verification for server-side Groq primary -> secondary API key failover.
 * Run with: node --experimental-strip-types scripts/verify-groq-failover.mjs
 */

import assert from "node:assert/strict";
import {
  fetchGroqWithKeyFailover,
  getConfiguredGroqKeys,
  GroqServiceError,
} from "../src/lib/ai/groq-client.ts";

const PRIMARY_KEY = "gsk_test_primary_secret_111111";
const SECONDARY_KEY = "gsk_test_secondary_secret_222222";

function makeJsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function run() {
  const capturedWarns = [];
  const origWarn = console.warn;
  console.warn = (...args) => {
    capturedWarns.push(args.map(String).join(" "));
  };

  try {
    console.log("1. Testing key resolution, alias support, placeholder filtering, and deduplication...");
    assert.deepEqual(
      getConfiguredGroqKeys({
        GROQ_API_KEY: "your_groq_api_key_here",
        GROQ_API_KEY_SECONDARY: "your_secondary_groq_api_key_here",
      }),
      []
    );

    const bothSecondary = getConfiguredGroqKeys({
      GROQ_API_KEY: PRIMARY_KEY,
      GROQ_API_KEY_SECONDARY: SECONDARY_KEY,
    });
    assert.deepEqual(bothSecondary, [
      { slot: "primary", apiKey: PRIMARY_KEY },
      { slot: "secondary", apiKey: SECONDARY_KEY },
    ]);

    const bothFallbackAlias = getConfiguredGroqKeys({
      GROQ_API_KEY: PRIMARY_KEY,
      GROQ_API_KEY_FALLBACK: SECONDARY_KEY,
    });
    assert.deepEqual(bothFallbackAlias, [
      { slot: "primary", apiKey: PRIMARY_KEY },
      { slot: "secondary", apiKey: SECONDARY_KEY },
    ]);

    const deduped = getConfiguredGroqKeys({
      GROQ_API_KEY: PRIMARY_KEY,
      GROQ_API_KEY_SECONDARY: PRIMARY_KEY,
    });
    assert.equal(deduped.length, 1);

    await assert.rejects(
      () =>
        fetchGroqWithKeyFailover({
          url: "https://api.groq.com/openai/v1/chat/completions",
          buildInit: (apiKey) => ({
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}` },
          }),
          env: {},
        }),
      (err) => {
        assert.ok(err instanceof GroqServiceError);
        assert.equal(err.statusCode, 503);
        assert.equal(err.code, "GROQ_NOT_CONFIGURED");
        assert.ok(!err.message.includes("GROQ_API_KEY"));
        return true;
      }
    );
    console.log("   ✓ Key resolution & placeholder hygiene passed.");

    console.log("2. Testing primary key success (no unnecessary failover)...");
    const seenAuth1 = [];
    const okPrimary = await fetchGroqWithKeyFailover({
      url: "https://api.groq.com/openai/v1/chat/completions",
      env: {
        GROQ_API_KEY: PRIMARY_KEY,
        GROQ_API_KEY_SECONDARY: SECONDARY_KEY,
      },
      buildInit: (apiKey) => ({
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      }),
      fetchImpl: async (_url, init) => {
        seenAuth1.push(init?.headers?.Authorization);
        return makeJsonResponse(200, { choices: [{ message: { content: "ok" } }] });
      },
    });
    assert.equal(okPrimary.ok, true);
    assert.equal(okPrimary.keySlot, "primary");
    assert.equal(okPrimary.failedOver, false);
    assert.equal(okPrimary.attempts, 1);
    assert.deepEqual(seenAuth1, [`Bearer ${PRIMARY_KEY}`]);
    console.log("   ✓ Primary success stayed on primary key.");

    console.log("3. Testing automatic failover on 429 rate limit / quota exceeded...");
    const seenAuth429 = [];
    const failover429 = await fetchGroqWithKeyFailover({
      url: "https://api.groq.com/openai/v1/chat/completions",
      env: {
        GROQ_API_KEY: PRIMARY_KEY,
        GROQ_API_KEY_SECONDARY: SECONDARY_KEY,
      },
      buildInit: (apiKey) => ({
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      }),
      fetchImpl: async (_url, init) => {
        const auth = init?.headers?.Authorization;
        seenAuth429.push(auth);
        if (auth === `Bearer ${PRIMARY_KEY}`) {
          return makeJsonResponse(429, {
            error: { code: "rate_limit_exceeded", message: "raw secret internal detail" },
          });
        }
        return makeJsonResponse(200, { choices: [{ message: { content: "recovered" } }] });
      },
    });
    assert.equal(failover429.ok, true);
    assert.equal(failover429.keySlot, "secondary");
    assert.equal(failover429.failedOver, true);
    assert.equal(failover429.attempts, 2);
    assert.deepEqual(seenAuth429, [
      `Bearer ${PRIMARY_KEY}`,
      `Bearer ${SECONDARY_KEY}`,
    ]);
    console.log("   ✓ 429 automatically failed over to secondary key and succeeded.");

    console.log("4. Testing automatic failover on 5xx upstream & network errors...");
    for (const mode of ["503", "network", "401"]) {
      const seen = [];
      const res = await fetchGroqWithKeyFailover({
        url: "https://api.groq.com/openai/v1/audio/transcriptions",
        serviceLabel: "Groq Whisper",
        env: {
          GROQ_API_KEY: PRIMARY_KEY,
          GROQ_API_KEY_FALLBACK: SECONDARY_KEY,
        },
        buildInit: (apiKey) => ({
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}` },
        }),
        fetchImpl: async (_url, init) => {
          const auth = init?.headers?.Authorization;
          seen.push(auth);
          if (auth === `Bearer ${PRIMARY_KEY}`) {
            if (mode === "network") {
              throw new TypeError("fetch failed: ECONNRESET");
            }
            return makeJsonResponse(Number(mode), {
              error: { code: mode === "401" ? "invalid_api_key" : "server_error" },
            });
          }
          return makeJsonResponse(200, { text: "Parson busy hoon, Friday kar do" });
        },
      });
      assert.equal(res.ok, true, `Failover should succeed for primary ${mode}`);
      assert.equal(res.keySlot, "secondary");
      assert.equal(res.failedOver, true);
      assert.equal(res.attempts, 2);
      assert.deepEqual(seen, [`Bearer ${PRIMARY_KEY}`, `Bearer ${SECONDARY_KEY}`]);
    }
    console.log("   ✓ 503, network error, and 401 all failed over to secondary key.");

    console.log("5. Testing non-key error (404 model_not_found) does not retry secondary key...");
    const seen404 = [];
    const notFoundRes = await fetchGroqWithKeyFailover({
      url: "https://api.groq.com/openai/v1/chat/completions",
      env: {
        GROQ_API_KEY: PRIMARY_KEY,
        GROQ_API_KEY_SECONDARY: SECONDARY_KEY,
      },
      buildInit: (apiKey) => ({
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      }),
      fetchImpl: async (_url, init) => {
        seen404.push(init?.headers?.Authorization);
        return makeJsonResponse(404, { error: { code: "model_not_found" } });
      },
    });
    assert.equal(notFoundRes.ok, false);
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.attempts, 1);
    assert.equal(notFoundRes.failedOver, false);
    console.log("   ✓ Non-key 404 did not waste a secondary key retry.");

    console.log("6. Testing both keys failing returns clean sanitized failure without secret leakage...");
    const bothFail = await fetchGroqWithKeyFailover({
      url: "https://api.groq.com/openai/v1/chat/completions",
      env: {
        GROQ_API_KEY: PRIMARY_KEY,
        GROQ_API_KEY_SECONDARY: SECONDARY_KEY,
      },
      buildInit: (apiKey) => ({
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      }),
      fetchImpl: async () =>
        makeJsonResponse(429, {
          error: {
            code: "rate_limit_exceeded",
            message: `Sensitive upstream body mentioning ${PRIMARY_KEY} and ${SECONDARY_KEY}`,
          },
        }),
    });
    assert.equal(bothFail.ok, false);
    assert.equal(bothFail.status, 429);
    assert.equal(bothFail.sawRateLimit, true);
    assert.equal(bothFail.attempts, 2);
    assert.equal(bothFail.failedOver, true);

    // Ensure NO warning log leaked either API key or sensitive upstream message
    const allLogs = capturedWarns.join("\n");
    assert.ok(!allLogs.includes(PRIMARY_KEY), "Logs must never include primary key");
    assert.ok(!allLogs.includes(SECONDARY_KEY), "Logs must never include secondary key");
    assert.ok(!allLogs.includes("Sensitive upstream body"), "Logs must never include raw provider error text");
    console.log("   ✓ Both-keys-failed and secret-hygiene checks passed.");

    console.log("\nALL GROQ KEY FAILOVER TESTS PASSED!");
  } finally {
    console.warn = origWarn;
  }
}

run().catch((err) => {
  console.error("FAILOVER VERIFICATION FAILED:", err);
  process.exit(1);
});
