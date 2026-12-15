import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { listAppointments, resetDemoData } from "@/lib/db";
import type { UiLanguage } from "@/lib/i18n/translations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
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

  let language: UiLanguage = "en";
  try {
    const body = (await request.json()) as { language?: unknown };
    if (body?.language === "ur") language = "ur";
  } catch {
    // Empty body is valid
  }

  try {
    const summary = resetDemoData();
    const appointments = listAppointments();

    return NextResponse.json({
      ok: true,
      message:
        language === "ur"
          ? "شفا کیئر فیملی کلینک کا ڈیمو ڈیٹا ابتدائی حالت میں بحال کر دیا گیا ہے۔"
          : "ShifaCare Family Clinic demo data reset to exact initial seed state.",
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
