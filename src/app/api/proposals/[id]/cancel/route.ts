import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { appendChatMessage } from "@/lib/db";
import { cancel_change, get_my_appointments } from "@/lib/scheduling/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { ok: false, error: "Invalid proposal ID." },
      { status: 400 }
    );
  }

  const result = cancel_change(id, sessionUser);
  if (!result.ok) {
    const status = result.message.includes("not authorized") ? 403 : 400;
    return NextResponse.json(
      { ok: false, error: result.message },
      { status }
    );
  }

  appendChatMessage({
    sessionOrUserId: `chat:${sessionUser.id}`,
    role: "assistant",
    content: result.message,
    proposalJson: { proposalId: id, decision: "CANCELLED" },
  });

  return NextResponse.json({
    ok: true,
    message: result.message,
    myAppointments: get_my_appointments(sessionUser),
  });
}
