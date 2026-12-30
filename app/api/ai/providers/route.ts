import { connection, NextResponse } from "next/server";
import { isKnownProviderName, normalizeHttpsAddress } from "@/lib/ai";
import { encryptSecret } from "@/lib/ai-secret";
import { getSupabaseAdmin } from "../../tickets/supabase";

const NO_STORE = { "Cache-Control": "no-store" };

type ProviderRow = {
  name: string;
  model: string;
  hint: string;
  active: boolean;
};

function publicProvider(row: ProviderRow) {
  return {
    name: row.name,
    model: row.model,
    hint: row.hint,
    active: row.active,
  };
}

export async function GET() {
  await connection();

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ai_providers")
      .select("name, model, hint, active")
      .order("name", { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json(
      (data ?? []).map((row: ProviderRow) => publicProvider(row)),
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error("Failed to load AI providers:", error);
    return NextResponse.json(
      { error: "Could not load AI settings" },
      { status: 500, headers: NO_STORE },
    );
  }
}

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
    const name = fields.name;

    if (!isKnownProviderName(name)) {
      return NextResponse.json(
        { error: "Please choose a valid provider" },
        { status: 400, headers: NO_STORE },
      );
    }

    const address = normalizeHttpsAddress(fields.address);
    if (!address) {
      return NextResponse.json(
        { error: "Address must start with https://" },
        { status: 400, headers: NO_STORE },
      );
    }

    const model = typeof fields.model === "string" ? fields.model.trim() : "";
    if (model === "") {
      return NextResponse.json(
        { error: "Please choose a model" },
        { status: 400, headers: NO_STORE },
      );
    }

    const apiKey =
      typeof fields.apiKey === "string" ? fields.apiKey.trim() : "";
    if (apiKey === "") {
      return NextResponse.json(
        { error: "Please paste an API key" },
        { status: 400, headers: NO_STORE },
      );
    }

    let encrypted: string;
    try {
      encrypted = encryptSecret(apiKey);
    } catch (secretError) {
      console.error(
        "Failed to encrypt AI provider key:",
        secretError instanceof Error ? secretError.message : String(secretError),
      );
      return NextResponse.json(
        { error: "AI settings are not configured on the server" },
        { status: 500, headers: NO_STORE },
      );
    }

    const supabase = getSupabaseAdmin();
    const hint = apiKey.slice(-4);

    const { data: existing, error: existingError } = await supabase
      .from("ai_providers")
      .select("name")
      .eq("name", name)
      .maybeSingle();

    if (existingError) {
      throw existingError;
    }

    if (existing) {
      const { data, error } = await supabase
        .from("ai_providers")
        .update({ address, model, secret: encrypted, hint })
        .eq("name", name)
        .select("name, model, hint, active")
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error("Provider was not updated");
      }

      return NextResponse.json(publicProvider(data as ProviderRow), {
        headers: NO_STORE,
      });
    }

    const { data, error } = await supabase
      .from("ai_providers")
      .insert({
        name,
        address,
        model,
        secret: encrypted,
        hint,
        active: false,
      })
      .select("name, model, hint, active")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("Provider was not saved");
    }

    return NextResponse.json(publicProvider(data as ProviderRow), {
      status: 201,
      headers: NO_STORE,
    });
  } catch (error) {
    console.error("Failed to save AI provider:", error);
    return NextResponse.json(
      { error: "Could not save provider" },
      { status: 500, headers: NO_STORE },
    );
  }
}
