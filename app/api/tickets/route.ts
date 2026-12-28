import { connection, NextResponse } from "next/server";
import { sendTicketRaisedEmail } from "@/lib/email";
import { getSupabaseAdmin } from "./supabase";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  await connection();

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json(data ?? [], { headers: NO_STORE });
  } catch (error) {
    console.error("Failed to load tickets:", error);
    return NextResponse.json(
      { error: "Could not load tickets" },
      { status: 500, headers: NO_STORE },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const title = typeof body?.title === "string" ? body.title.trim() : "";

    if (title === "") {
      return NextResponse.json(
        { error: "Please enter a title" },
        { status: 400, headers: NO_STORE },
      );
    }

    const description =
      typeof body?.description === "string" ? body.description : "";
    const priority = typeof body?.priority === "string" ? body.priority : "";

    if (!["Low", "Medium", "High"].includes(priority)) {
      return NextResponse.json(
        { error: "Please choose a priority" },
        { status: 400, headers: NO_STORE },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("tickets")
      .insert({
        title,
        description,
        priority,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    try {
      await sendTicketRaisedEmail({
        id: data.id,
        title: data.title,
        priority: data.priority,
        description: data.description,
      });
    } catch (emailError) {
      console.error(
        "Failed to send ticket raised email:",
        emailError instanceof Error ? emailError.message : String(emailError),
      );
    }

    return NextResponse.json(data, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error("Failed to create ticket:", error);
    return NextResponse.json(
      { error: "Could not create ticket" },
      { status: 500, headers: NO_STORE },
    );
  }
}
