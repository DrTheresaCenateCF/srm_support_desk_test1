import { NextResponse } from "next/server";
import { sendTicketAnsweredEmail } from "@/lib/email";
import { getSupabaseAdmin } from "../../supabase";

const NO_STORE = { "Cache-Control": "no-store" };

function parseTicketId(id: string) {
  if (!/^\d+$/.test(id)) {
    return null;
  }

  const value = Number(id);
  if (!Number.isSafeInteger(value) || value < 1) {
    return null;
  }

  return value;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const ticketId = parseTicketId(id);

    if (ticketId === null) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const body = await request.json().catch(() => null);
    const reply = typeof body?.body === "string" ? body.body.trim() : "";

    if (reply === "") {
      return NextResponse.json(
        { error: "Please enter a reply" },
        { status: 400, headers: NO_STORE },
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .select("id")
      .eq("id", ticketId)
      .maybeSingle();

    if (ticketError) {
      throw ticketError;
    }

    if (!ticket) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const { data, error } = await supabase
      .from("replies")
      .insert({
        ticket_id: ticketId,
        body: reply,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    let emailFailed = false;

    try {
      await sendTicketAnsweredEmail(ticketId, reply);
    } catch (emailError) {
      emailFailed = true;
      console.error(
        "Failed to send ticket answered email:",
        emailError instanceof Error ? emailError.message : String(emailError),
      );
    }

    return NextResponse.json(
      { ...data, emailFailed },
      { status: 201, headers: NO_STORE },
    );
  } catch (error) {
    console.error("Failed to create reply:", error);
    return NextResponse.json(
      { error: "Could not create reply" },
      { status: 500, headers: NO_STORE },
    );
  }
}
