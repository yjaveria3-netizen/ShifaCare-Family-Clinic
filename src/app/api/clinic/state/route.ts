import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import {
  CLINIC_TIMEZONE,
  getClinicNowIso,
  getClinicToday,
} from "@/lib/clinic-schedule";
import {
  AppointmentStatus,
  listAppointments,
  listChangeLogs,
  listChatMessages,
  listDoctors,
  listUsers,
} from "@/lib/db";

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
    const doctorIdFilter = searchParams.get("doctorId")?.trim() || undefined;
    const dateFilter = searchParams.get("date")?.trim() || undefined;
    const statusParam = searchParams.get("status")?.trim() || undefined;

    if (dateFilter && !ISO_DATE_RE.test(dateFilter)) {
      return NextResponse.json(
        { ok: false, error: "Invalid date filter. Use YYYY-MM-DD." },
        { status: 400 }
      );
    }

    const statusFilter =
      statusParam === "BOOKED" || statusParam === "CANCELLED"
        ? (statusParam as AppointmentStatus)
        : undefined;
    if (statusParam && !statusFilter) {
      return NextResponse.json(
        { ok: false, error: "Invalid status filter. Use BOOKED or CANCELLED." },
        { status: 400 }
      );
    }

    const doctors = listDoctors();
    const clinicMeta = {
      name: "ShifaCare Family Clinic",
      location: "Islamabad",
      clinicToday: getClinicToday(),
      clinicNowIso: getClinicNowIso(),
      timezone: CLINIC_TIMEZONE,
    };

    if (sessionUser.role === "reception") {
      const users = listUsers();
      const appointments = listAppointments({
        doctorId: doctorIdFilter,
        dateStr: dateFilter,
        status: statusFilter,
      });
      const allAppointments = listAppointments();
      const chatMessages = listChatMessages();
      const changeLogs = listChangeLogs();

      return NextResponse.json({
        ok: true,
        user: sessionUser,
        clinic: clinicMeta,
        counts: {
          users: users.length,
          doctors: doctors.length,
          appointments: allAppointments.length,
          bookedAppointments: allAppointments.filter(
            (a) => a.status === "BOOKED"
          ).length,
          chatMessages: chatMessages.length,
          changeLogs: changeLogs.length,
        },
        users,
        doctors,
        appointments,
        changeLogs,
      });
    }

    if (sessionUser.role === "doctor") {
      const ownDoctor = doctors.find((d) => d.userId === sessionUser.id);
      const appointments = ownDoctor
        ? listAppointments({
            doctorId: ownDoctor.id,
            dateStr: dateFilter,
            status: statusFilter,
          })
        : [];
      return NextResponse.json({
        ok: true,
        user: sessionUser,
        clinic: clinicMeta,
        counts: {
          doctors: doctors.length,
          appointments: appointments.length,
          bookedAppointments: appointments.filter((a) => a.status === "BOOKED")
            .length,
        },
        doctors,
        appointments,
      });
    }

    // Patient: strictly isolated to own appointments only
    const myAppointments = listAppointments({
      patientId: sessionUser.id,
      doctorId: doctorIdFilter,
      dateStr: dateFilter,
      status: statusFilter,
    });
    return NextResponse.json({
      ok: true,
      user: sessionUser,
      clinic: clinicMeta,
      counts: {
        doctors: doctors.length,
        appointments: myAppointments.length,
        bookedAppointments: myAppointments.filter((a) => a.status === "BOOKED")
          .length,
      },
      doctors,
      appointments: myAppointments,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load clinic state." },
      { status: 500 }
    );
  }
}
