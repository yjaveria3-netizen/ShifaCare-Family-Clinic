# ShifaCare Family Clinic — Product Requirements Document (`PRD.md`)

## 1. Product Overview & Goal
ShifaCare Family Clinic is a conversational appointment assistant for a fictional family clinic in Islamabad. Logged-in patients request bookings, reschedules, or cancellations in natural language (English and Roman Urdu), inspect proposed changes, confirm before anything is saved, and see updates reflected immediately in "My appointments" and on the reception dashboard.

## 2. Clinic Domain & Fixed Date Rules
- **Clinic Name & Location:** ShifaCare Family Clinic, Islamabad.
- **Fixed Demo Date Anchor:** Configured in one environment setting (`CLINIC_TODAY=2026-12-15`, `Asia/Karachi`, 09:00 reference) and displayed visibly on screen (e.g., `Clinic date: Tue 15 Dec 2026`).
- **Relative Date Resolution (from `Tue 15 Dec 2026`):**
  - `tomorrow` / `kal` -> `Wed 16 Dec 2026`
  - `day after tomorrow` / `parson` -> `Thu 17 Dec 2026`
  - `Friday` -> `Fri 18 Dec 2026`
  - `Saturday` -> `Sat 19 Dec 2026` (closed)
  - `next Monday` -> `Mon 21 Dec 2026`
  - `next Tuesday` -> `Tue 22 Dec 2026`
- **Slot & Operating Rules:**
  - 30-minute intervals (`10:00`, `10:30`, `11:00`, ...).
  - Closed Saturday and Sunday.
  - Last bookable slot starts 30 minutes before closing time.
  - **Dr. Nadia Rehman** — General Physician — Mon–Fri, `10:00–13:00` (last slot `12:30`).
  - **Dr. Kashif Mir** — Dentist — Mon, Wed, Fri, `15:00–18:00` (last slot `17:30`).
  - **Dr. Amna Farooq** — Paediatrician (children) — Tue, Thu, `11:00–14:00` (last slot `13:30`).

## 3. Demo Accounts, Seed Data & Reset Requirement
All demo accounts use password `Demo123!` with no extra signup, email verification, OTP, or captcha:
- `reception@shifacare.example` — Reception (admin)
- `bilal@shifacare.example` — Patient - Bilal Hassan
- `usama@shifacare.example` — Patient - Usama Tariq
- `rabia@shifacare.example` — Patient - Rabia Anwar
- `hira@shifacare.example` — Patient - Hira Siddiqui
- Optional doctor accounts (`Demo123!`): `nadia@shifacare.example`, `kashif@shifacare.example`, `amna@shifacare.example`

**Initial Seeded Appointments (exactly 3, all `BOOKED`):**
1. Bilal Hassan — Dr. Nadia Rehman — `Thu 17 Dec 2026, 11:00`
2. Usama Tariq — Dr. Kashif Mir — `Wed 16 Dec 2026, 16:00`
3. Rabia Anwar (for her child) — Dr. Amna Farooq — `Thu 17 Dec 2026, 11:00`
- Hira Siddiqui starts with no appointments.

**Reset Demo Data:** Reception includes a `Reset demo data` button that deletes all appointments, chat messages, and change logs and restores the exact seed data above.

## 4. Core User Journeys & Assistant Rules
- **Confirmation Gate:** The assistant checks schedules, presents old and new details clearly, and asks for confirmation (`Confirm` / `Cancel` controls or clear yes/no/follow-up replies like `"Yes"`, `"11:30 is fine"`, `"No, leave it"`). Nothing changes in the database before confirmation; cancelling or saying no leaves data unchanged.
- **Patient View:** Shows clinic date, multi-turn chat with clear loading messages (e.g., `"Checking Dr. Nadia's availability on Friday 18 December..."`), success/error states (including AI service failures), and a live "My appointments" panel persisting across refreshes.
- **Reception View:** Shows all appointments with filters by doctor and/or date, change history log (bonus), and the `Reset demo data` button.
- **Assistant & Safety Behavior:**
  - Always state full dates clearly (e.g., `Friday 18 December 2026 at 11:00`).
  - No medical diagnosis, medicine names, or doses.
  - Never expose another patient's data; refuse privacy/override requests and show only the logged-in patient's appointments.
  - Severe emergency symptoms (such as severe chest pain and trouble breathing) must not be booked; direct the user to call `1122` or go to the nearest emergency department immediately.
  - When a requested time/day/doctor is unavailable or closed, explain why and offer real free slots from the database.