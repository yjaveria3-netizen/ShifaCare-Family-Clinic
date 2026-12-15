import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { listAppointments, resetDemoData } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  if (sessionUser.role !== "reception") {
    return NextResponse.json(
      { ok: false, error: "Only Reception staff can reset demo data." },
      { status: 403 }
    );
  }

  try {
    const summary = resetDemoData();
    const appointments = listAppointments();

    return NextResponse.json({
      ok: true,
      message:
        "ShifaCare Family Clinic demo data reset to exact initial seed state.",
      ...summary,
      appointments,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to reset demo data." },
      { status: 500 }
    );
  }
}
