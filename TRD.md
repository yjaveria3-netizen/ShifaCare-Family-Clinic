# ShifaCare Family Clinic — Technical Requirements Document (`TRD.md`)

## 1. Architectural Principle (Backend & DB as Source of Truth)
The LLM/AI layer only interprets natural language (English and Roman Urdu), resolves relative dates against `CLINIC_TODAY`, and invokes structured backend tools/actions. Availability checks, working-hours checks, past-time checks, conflict prevention, session binding, and database writes are enforced strictly in backend code and database constraints—never by trusting free-form AI text.

## 2. Configuration & Environment
- Centralize `CLINIC_TODAY` (default `2026-12-15`, `Asia/Karachi`) and schedule definitions in one server-side date/schedule module.
- Require `GROQ_API_KEY` and database connection settings in server environment variables; document placeholders in `.env.example` only.

## 3. Data Model & Constraints
- **Users:** `id`, `email` (unique, lowercase), `name`, `role` (`patient` | `reception` | `doctor`), `passwordHash`, `patientKey` / `doctorKey`.
- **Doctors:** `id`, `name`, `specialty`, `workingDays` (e.g. Mon–Fri), `startTime`, `endTime`, `slotMinutes` (`30`).
- **Appointments:** `id`, `patientId`, `doctorId`, `startAt` (stored/normalized cleanly in `Asia/Karachi` / ISO), `status` (`BOOKED` | `CANCELLED`), `note` (e.g., `"for her child"`), `createdAt`, `updatedAt`.
  - Enforce a database `UNIQUE` constraint on `(doctorId, startAt)` for active `BOOKED` rows so concurrent confirmations cannot double-book the same doctor and slot.
- **ChangeLogs:** `id`, `appointmentId`, `action` (`CREATED` | `RESCHEDULED` | `CANCELLED` | `RESET`), `oldStart`, `newStart`, `actorRole`, `actorLabel`, `summary`, `createdAt`.
- **ChatMessages:** `id`, `sessionOrUserId`, `role` (`user` | `assistant` | `system`), `content`, `proposalJson`, `createdAt`.

## 4. Backend Tools & Validation Pipeline
Expose deterministic backend functions/services:
- `list_doctors()`
- `get_my_appointments(sessionUser)` — always uses the authenticated session user (`sessionUser.id` / mapped patient record), ignoring any patient name typed in chat or model tool arguments.
- `get_available_slots(doctorId, date)` — generates valid 30-minute slots within doctor working days and `[startTime, endTime - 30m]`, filters out past slots relative to clinic date/time, and excludes already `BOOKED` slots.
- `propose_change(action, sessionUser, payload)` — validates target appointment/slot and returns a pending confirmation proposal without mutating DB state.
- `confirm_change(proposalId, sessionUser)` / `cancel_change(proposalId, sessionUser)` — re-validates on commit, executes inside a database transaction, catches unique-constraint collisions cleanly (returning a friendly conflict message + real free alternatives), and writes a `ChangeLog` entry.
- `reset_demo_data(sessionUser)` — restricted to `reception`; clears appointments, chat messages, and change logs, then re-seeds the exact 3 initial `BOOKED` appointments and demo users.

## 5. Error Handling & Reliability
- Return clear, structured UI/API errors on invalid inputs, slot conflicts, closed days/hours, or Groq API/network/quota failures without exposing raw stack traces or SQL errors.
- Persist all state in the database so page reloads and separate sessions/devices see consistent state.