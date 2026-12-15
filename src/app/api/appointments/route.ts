import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import {
  AppointmentStatus,
  createAppointment,
  DoubleBookingError,
  listAppointments,
  listDoctors,
  SlotValidationError,
} from "@/lib/db";
import { get_available_slots } from "@/lib/scheduling/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId")?.trim() || undefined;
    const statusParam = searchParams.get("status")?.trim() || undefined;
    const dateStr = searchParams.get("date")?.trim() || undefined;

    if (dateStr && !ISO_DATE_RE.test(dateStr)) {
      return NextResponse.json(
        { ok: false, error: "Invalid date parameter. Use YYYY-MM-DD." },
        { status: 400 }
      );
    }

    if (doctorId && dateStr && searchParams.get("mode") === "slots") {
      const availability = get_available_slots(doctorId, dateStr);
      return NextResponse.json({ ok: true, availability });
    }

    const status =
      statusParam === "BOOKED" || statusParam === "CANCELLED"
        ? (statusParam as AppointmentStatus)
        : undefined;
    if (statusParam && !status) {
      return NextResponse.json(
        { ok: false, error: "Invalid status filter. Use BOOKED or CANCELLED." },
        { status: 400 }
      );
    }

    if (sessionUser.role === "patient") {
      const appointments = listAppointments({
        patientId: sessionUser.id,
        doctorId,
        dateStr,
        status,
      });
      return NextResponse.json({ ok: true, appointments });
    }

    if (sessionUser.role === "doctor") {
      const ownDoctor = listDoctors().find((d) => d.userId === sessionUser.id);
      const appointments = ownDoctor
        ? listAppointments({ doctorId: ownDoctor.id, dateStr, status })
        : [];
      return NextResponse.json({ ok: true, appointments });
    }

    const patientId = searchParams.get("patientId")?.trim() || undefined;
    const appointments = listAppointments({
      doctorId,
      patientId,
      dateStr,
      status,
    });
    return NextResponse.json({ ok: true, appointments });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to fetch appointments." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      patientId?: unknown;
      patientUserId?: unknown;
      doctorId?: unknown;
      dateStr?: unknown;
      startTime?: unknown;
      note?: unknown;
    };

    const doctorId =
      typeof body.doctorId === "string" ? body.doctorId.trim() : "";
    const dateStr = typeof body.dateStr === "string" ? body.dateStr.trim() : "";
    const startTime =
      typeof body.startTime === "string" ? body.startTime.trim() : "";

    if (!doctorId || !dateStr || !startTime) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Missing required fields: doctorId, dateStr (YYYY-MM-DD), and startTime (HH:MM).",
        },
        { status: 400 }
      );
    }

    // Patients are strictly bound to their session ID; only Reception may book on behalf of another patient
    const requestedPatient =
      typeof body.patientId === "string"
        ? body.patientId.trim()
        : typeof body.patientUserId === "string"
          ? body.patientUserId.trim()
          : "";
    const targetPatientId =
      sessionUser.role === "reception" && requestedPatient
        ? requestedPatient
        : sessionUser.id;

    const appointment = createAppointment({
      patientId: targetPatientId,
      doctorId,
      dateStr,
      startTime,
      note: typeof body.note === "string" ? body.note.slice(0, 200) : "",
      actorRole: sessionUser.role,
      actorLabel: sessionUser.name,
      actorUserId: sessionUser.id,
    });

    return NextResponse.json({ ok: true, appointment }, { status: 201 });
  } catch (error) {
    if (error instanceof DoubleBookingError) {
      return NextResponse.json(
        {
          ok: false,
          code: error.code,
          error:
            "That appointment slot is already booked. Please choose another available time.",
        },
        { status: 409 }
      );
    }
    if (error instanceof SlotValidationError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to create appointment." },
      { status: 500 }
    );
  }
}
