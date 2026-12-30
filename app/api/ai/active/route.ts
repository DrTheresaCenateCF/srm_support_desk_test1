import { NextResponse } from "next/server";
import { isKnownProviderName } from "@/lib/ai";
import { getSupabaseAdmin } from "../../tickets/supabase";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400, headers: NO_STORE },
      );
    }

    const fields = body as Record<string, unknown>;
    const rawName = fields.name;
    const supabase = getSupabaseAdmin();

    if (rawName === null || rawName === undefined || rawName === "") {
      const { error } = await supabase
        .from("ai_providers")
        .update({ active: false })
        .eq("active", true);

      if (error) {
        throw error;
      }

      return NextResponse.json({ active: null }, { headers: NO_STORE });
    }

    if (!isKnownProviderName(rawName)) {
      return NextResponse.json(
        { error: "Please choose a valid provider" },
        { status: 400, headers: NO_STORE },
      );
    }

    const { data: provider, error: findError } = await supabase
      .from("ai_providers")
      .select("name")
      .eq("name", rawName)
      .maybeSingle();

    if (findError) {
      throw findError;
    }

    if (!provider) {
      return NextResponse.json(
        { error: "Provider not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const { error: clearError } = await supabase
      .from("ai_providers")
      .update({ active: false })
      .neq("name", rawName);

    if (clearError) {
      throw clearError;
    }

    const { error: activateError } = await supabase
      .from("ai_providers")
      .update({ active: true })
      .eq("name", rawName);

    if (activateError) {
      throw activateError;
    }

    return NextResponse.json({ active: rawName }, { headers: NO_STORE });
  } catch (error) {
    console.error("Failed to change active AI provider:", error);
    return NextResponse.json(
      { error: "Could not change AI provider" },
      { status: 500, headers: NO_STORE },
    );
  }
}
