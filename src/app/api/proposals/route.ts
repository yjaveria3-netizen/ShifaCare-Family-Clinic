import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { propose_change, ProposalAction } from "@/lib/scheduling/tools";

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

  try {
    const body = (await request.json()) as {
      action?: unknown;
      doctorId?: unknown;
      appointmentId?: unknown;
      date?: unknown;
      startTime?: unknown;
      note?: unknown;
    };

    const action =
      body.action === "BOOK" ||
      body.action === "RESCHEDULE" ||
      body.action === "CANCEL"
        ? (body.action as ProposalAction)
        : null;

    if (!action) {
      return NextResponse.json(
        { ok: false, error: "Valid action required: BOOK, RESCHEDULE, or CANCEL." },
        { status: 400 }
      );
    }

    const result = propose_change(
      {
        action,
        doctorId: typeof body.doctorId === "string" ? body.doctorId : undefined,
        appointmentId:
          typeof body.appointmentId === "string"
            ? body.appointmentId
            : undefined,
        date: typeof body.date === "string" ? body.date : undefined,
        startTime:
          typeof body.startTime === "string" ? body.startTime : undefined,
        note: typeof body.note === "string" ? body.note.slice(0, 200) : undefined,
      },
      sessionUser
    );

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error || "Unable to propose change.",
          alternatives: result.alternatives ?? [],
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { ok: true, proposal: result.proposal },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
