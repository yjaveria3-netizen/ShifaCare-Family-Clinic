# ShifaCare Family Clinic — Security & Privacy Policy (`SECURITY.md`)

## 1. Secrets & Environment Hygiene
- Never commit API keys, database credentials, session secrets, or `.env` files containing real values to Git. Only `.env.example` with non-secret placeholders may be tracked.
- Keep `GROQ_API_KEY`, database URLs, and signing keys strictly server-side; never expose them in client components or `NEXT_PUBLIC_*` environment variables.
- Sanitize all API and UI error messages so stack traces, SQL queries, schema details, environment variables, and raw provider errors are never leaked to clients.

## 2. Authentication & Session Security
- Support the exact challenge demo logins (`reception@shifacare.example`, `bilal@shifacare.example`, `usama@shifacare.example`, `rabia@shifacare.example`, `hira@shifacare.example`, and optional doctor accounts) using password `Demo123!` without adding OTP, email verification, or captcha barriers.
- Hash passwords using a strong algorithm (`scrypt` or `bcryptjs`) rather than storing plain-text passwords.
- Issue signed, `HttpOnly` session tokens/cookies verified server-side; never trust raw `userId`, `patientId`, or `role` fields supplied in client request bodies.
- Return `401 Unauthorized` for unauthenticated requests to protected APIs and `403 Forbidden` when a non-reception user attempts reception-only operations (viewing all patients' appointments, reading full audit logs, or resetting demo data).

## 3. Patient Data Isolation & Prompt-Injection Resistance
- Derive the acting patient strictly from the authenticated session on every read, booking, reschedule, and cancellation.
- Prevent cross-patient access: a logged-in patient can view and manage only their own appointments and chat session.
- Treat all user chat messages as untrusted input; reject or safely ignore attempts to override system rules or fetch other patients' appointments or doctor rosters outside permitted scope.

## 4. Input Validation & Quota Protection
- Validate request payloads, date strings (`YYYY-MM-DD`), slot times (`HH:mm`), action types, filter parameters, and message lengths server-side before querying the database or calling Groq.
- Apply lightweight per-session/per-IP rate limiting or request throttling on AI chat endpoints to protect Groq API quota during testing and live judging.