<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Security & Access Control Rules

- **No Secrets in Code or Client Bundles:** Never hard-code API keys, database credentials, or signing secrets in source files, and never expose server-only secrets (`GROQ_API_KEY`, DB connection strings, etc.) via `NEXT_PUBLIC_*` or client components. Keep only placeholders in `.env.example` and verify no real secrets are committed.
- **Safe Error Handling:** Never return raw stack traces, SQL/database errors, environment variables, or internal provider error details in API responses or UI error banners.
- **Session & Role Enforcement:** Authenticate users server-side and derive identity and role (`patient`, `reception`, `doctor`) from the verified session—never trust `userId`, `patientId`, or `role` sent in client request bodies. Enforce `401` for unauthenticated private routes and `403` for reception-only endpoints (such as viewing all appointments, change logs, or resetting demo data).
- **Patient Data Isolation & Backend Authority:** Always scope patient reads, bookings, reschedules, and cancellations to the logged-in patient's session. Never let prompt text or AI tool arguments override the session patient or expose another patient's records. Perform all schedule, working-hours, slot-availability, conflict, and confirmation checks on the server and database.
- **Input Validation & Rate Guardrails:** Validate and bound all request inputs (action types, dates, slots, message lengths, filters) on the server, and apply basic rate limiting / request guardrails on AI endpoints to prevent abuse or quota exhaustion.