import { NextResponse } from "next/server";
import { normalizeHttpsAddress } from "@/lib/ai";

const NO_STORE = { "Cache-Control": "no-store" };

type ModelsPayload = {
  data?: Array<{ id?: unknown }>;
};

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400, headers: NO_STORE },
    );
  }

  const fields = body as Record<string, unknown>;
  const address = normalizeHttpsAddress(fields.address);
  if (!address) {
    return NextResponse.json(
      { error: "Address must start with https://" },
      { status: 400, headers: NO_STORE },
    );
  }

  const apiKey = typeof fields.apiKey === "string" ? fields.apiKey.trim() : "";
  if (apiKey === "") {
    return NextResponse.json(
      { error: "Please paste an API key" },
      { status: 400, headers: NO_STORE },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${address}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      return NextResponse.json(
        { error: "API key was refused. Please check the key." },
        { status: 400, headers: NO_STORE },
      );
    }

    if (!response.ok) {
      console.error("Model list request failed:", response.status);
      return NextResponse.json(
        {
          error: "Could not check the key. The provider returned an error.",
        },
        { status: 502, headers: NO_STORE },
      );
    }

    const payload = (await response.json().catch(() => null)) as
      | ModelsPayload
      | null;
    const models = Array.isArray(payload?.data)
      ? Array.from(
          new Set(
            payload.data
              .map((item) => item?.id)
              .filter(
                (id): id is string =>
                  typeof id === "string" && id.trim() !== "",
              ),
          ),
        ).sort()
      : [];

    if (models.length === 0) {
      return NextResponse.json(
        { error: "No models were found for this key." },
        { status: 400, headers: NO_STORE },
      );
    }

    return NextResponse.json({ models }, { headers: NO_STORE });
  } catch (error) {
    if (controller.signal.aborted) {
      return NextResponse.json(
        { error: "Key check took too long. Please try again." },
        { status: 504, headers: NO_STORE },
      );
    }

    console.error(
      "Failed to check AI key:",
      error instanceof Error ? error.message : String(error),
    );
    return NextResponse.json(
      {
        error: "Could not reach the AI provider. Check the address and try again.",
      },
      { status: 502, headers: NO_STORE },
    );
  } finally {
    clearTimeout(timeout);
  }
}
