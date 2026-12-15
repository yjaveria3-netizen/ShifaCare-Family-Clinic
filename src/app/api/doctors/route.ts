import { NextResponse } from "next/server";
import { CLINIC_TIMEZONE, getClinicToday } from "@/lib/clinic-schedule";
import { list_doctors } from "@/lib/scheduling/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({
      ok: true,
      clinicToday: getClinicToday(),
      timezone: CLINIC_TIMEZONE,
      doctors: list_doctors(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load clinic doctors." },
      { status: 500 }
    );
  }
}
