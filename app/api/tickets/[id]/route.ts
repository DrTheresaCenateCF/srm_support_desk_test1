import { connection, NextResponse } from "next/server";
import { getSupabaseAdmin } from "../supabase";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();

  try {
    const { id } = await params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .eq("id", Number(id))
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    console.error("Failed to load ticket:", error);
    return NextResponse.json(
      { error: "Could not load ticket" },
      { status: 500, headers: NO_STORE },
    );
  }
}
