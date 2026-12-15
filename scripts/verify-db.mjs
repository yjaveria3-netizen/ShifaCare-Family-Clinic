/**
 * End-to-end verification script for ShifaCare Family Clinic's SQLite layer,
 * fixed CLINIC_TODAY=2026-12-15 schedule rules, DB UNIQUE double-booking prevention,
 * and POST /api/demo/reset restoration.
 *
 * Run while `npm run dev` is active: `node scripts/verify-db.mjs`
 */

import assert from "node:assert/strict";

const BASE = process.env.VERIFY_BASE_URL || "http://localhost:3000";

async function req(path, options) {
  const res = await fetch(`${BASE}${path}`, options);
  const body = await res.json();
  return { status: res.status, body };
}

async function run() {
  console.log("1. Resetting demo data via POST /api/demo/reset...");
  const reset1 = await req("/api/demo/reset", { method: "POST" });
  assert.equal(reset1.status, 200);
  assert.equal(reset1.body.ok, true);
  assert.equal(reset1.body.clinicToday, "2026-12-15");
  assert.equal(reset1.body.usersCount, 8);
  assert.equal(reset1.body.doctorsCount, 3);
  assert.equal(reset1.body.appointmentsCount, 3);
  assert.equal(reset1.body.chatMessagesCount, 0);
  assert.equal(reset1.body.changeLogsCount, 0);
  console.log("   ✓ Reset confirmed exact seed counts.");

  console.log("2. Inspecting persisted state via GET /api/clinic/state...");
  const state = await req("/api/clinic/state");
  assert.equal(state.status, 200);
  assert.equal(state.body.clinic.clinicToday, "2026-12-15");
  assert.equal(state.body.clinic.clinicNowIso, "2026-12-15T09:00:00+05:00");
  assert.equal(state.body.clinic.timezone, "Asia/Karachi");

  const booked = state.body.appointments;
  assert.equal(booked.length, 3);
  assert.ok(
    booked.some(
      (a) =>
        a.patientName === "Bilal Hassan" &&
        a.doctorName === "Dr. Nadia Rehman" &&
        a.startDatetime === "2026-12-17T11:00:00+05:00" &&
        a.status === "BOOKED"
    ),
    "Missing Bilal Hassan Thu 17 Dec 11:00 appointment"
  );
  assert.ok(
    booked.some(
      (a) =>
        a.patientName === "Usama Tariq" &&
        a.doctorName === "Dr. Kashif Mir" &&
        a.startDatetime === "2026-12-16T16:00:00+05:00" &&
        a.status === "BOOKED"
    ),
    "Missing Usama Tariq Wed 16 Dec 16:00 appointment"
  );
  assert.ok(
    booked.some(
      (a) =>
        a.patientName === "Rabia Anwar" &&
        a.forDependent === "Child" &&
        a.doctorName === "Dr. Amna Farooq" &&
        a.startDatetime === "2026-12-17T11:00:00+05:00" &&
        a.status === "BOOKED"
    ),
    "Missing Rabia Anwar (Child) Thu 17 Dec 11:00 appointment"
  );
  assert.equal(
    booked.filter((a) => a.patientName === "Hira Siddiqui").length,
    0,
    "Hira Siddiqui must have 0 appointments initially"
  );
  console.log("   ✓ Exact 3 BOOKED appointments and Hira = 0 verified.");

  console.log("3. Checking schedule rules (weekends closed & last bookable slot)...");
  const satSlots = await req(
    "/api/appointments?doctorId=dr-nadia-rehman&date=2026-12-19"
  );
  assert.equal(satSlots.body.slots.length, 0, "Clinic must be closed on Saturday");

  const nadiaThu = await req(
    "/api/appointments?doctorId=dr-nadia-rehman&date=2026-12-17"
  );
  assert.equal(nadiaThu.body.slots.length, 6, "Dr. Nadia 10:00-13:00 = 6 thirty-min slots");
  assert.equal(nadiaThu.body.slots[nadiaThu.body.slots.length - 1].startTime, "12:30");
  const slot1100 = nadiaThu.body.slots.find((s) => s.startTime === "11:00");
  assert.equal(slot1100.available, false, "11:00 Thu must already be booked");

  const lateBooking = await req("/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      patientUserId: "user-hira",
      doctorId: "dr-nadia-rehman",
      dateStr: "2026-12-17",
      startTime: "13:00",
    }),
  });
  assert.equal(lateBooking.status, 400, "13:00 closing time must be rejected");
  console.log("   ✓ Schedule bounds, 30-min slots, and closed weekend verified.");

  console.log("4. Testing DB UNIQUE constraint on duplicate & concurrent bookings...");
  const dupAttempt = await req("/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      patientUserId: "user-hira",
      doctorId: "dr-nadia-rehman",
      dateStr: "2026-12-17",
      startTime: "11:00",
      reason: "Attempt duplicate booking on Bilal's slot",
    }),
  });
  assert.equal(dupAttempt.status, 409);
  assert.equal(dupAttempt.body.code, "DOUBLE_BOOKING_CONFLICT");

  // Concurrent race test on free slot 12:30
  const [raceA, raceB] = await Promise.all([
    req("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientUserId: "user-hira",
        doctorId: "dr-nadia-rehman",
        dateStr: "2026-12-17",
        startTime: "12:30",
        reason: "Concurrent race A",
      }),
    }),
    req("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientUserId: "user-usama",
        doctorId: "dr-nadia-rehman",
        dateStr: "2026-12-17",
        startTime: "12:30",
        reason: "Concurrent race B",
      }),
    }),
  ]);
  const statuses = [raceA.status, raceB.status].sort();
  assert.deepEqual(
    statuses,
    [201, 409],
    `Expected exactly one 201 and one 409 on concurrent booking race, got ${statuses}`
  );
  console.log("   ✓ DB partial UNIQUE constraint blocked duplicate & concurrent double booking (201 + 409).");

  console.log("5. Verifying persistence & clean resetDemoData() restoration...");
  const midState = await req("/api/clinic/state");
  assert.equal(midState.body.counts.bookedAppointments, 4);
  assert.equal(midState.body.counts.changeLogs, 1);

  const reset2 = await req("/api/demo/reset", { method: "POST" });
  assert.equal(reset2.status, 200);
  assert.equal(reset2.body.appointmentsCount, 3);
  assert.equal(reset2.body.chatMessagesCount, 0);
  assert.equal(reset2.body.changeLogsCount, 0);
  console.log("   ✓ Persistence verified and POST /api/demo/reset cleanly restored exact seed state.");
  console.log("\nALL SHIFACARE DB CHECKS PASSED.");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
