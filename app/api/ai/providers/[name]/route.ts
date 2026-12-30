import { NextResponse } from "next/server";
import { isKnownProviderName } from "@/lib/ai";
import { getSupabaseAdmin } from "../../../tickets/supabase";

const NO_STORE = { "Cache-Control": "no-store" };

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  try {
    const { name } = await params;

    if (!isKnownProviderName(name)) {
      return NextResponse.json(
        { error: "Provider not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ai_providers")
      .delete()
      .eq("name", name)
      .select("name")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return NextResponse.json(
        { error: "Provider not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    return NextResponse.json({ removed: name }, { headers: NO_STORE });
  } catch (error) {
    console.error("Failed to remove AI provider:", error);
    return NextResponse.json(
      { error: "Could not remove provider" },
      { status: 500, headers: NO_STORE },
    );
  }
}
