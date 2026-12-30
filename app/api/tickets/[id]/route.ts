import { connection, NextResponse } from "next/server";
import { getSupabaseAdmin } from "../supabase";

const NO_STORE = { "Cache-Control": "no-store" };

const STATUSES = ["Open", "In progress", "Closed"];
const PRIORITIES = ["Low", "Medium", "High"];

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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();

  try {
    const { id } = await params;
    const ticketId = parseTicketId(id);

    if (ticketId === null) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .eq("id", ticketId)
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

    const [repliesResult, usersResult] = await Promise.all([
      supabase
        .from("replies")
        .select("id, ticket_id, body, created_at")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("users")
        .select("id, name")
        .order("name", { ascending: true }),
    ]);

    if (repliesResult.error) {
      throw repliesResult.error;
    }

    if (usersResult.error) {
      throw usersResult.error;
    }

    return NextResponse.json(
      {
        ...data,
        replies: repliesResult.data ?? [],
        users: usersResult.data ?? [],
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error("Failed to load ticket:", error);
    return NextResponse.json(
      { error: "Could not load ticket" },
      { status: 500, headers: NO_STORE },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();

  try {
    const { id } = await params;
    const ticketId = parseTicketId(id);

    if (ticketId === null) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404, headers: NO_STORE },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400, headers: NO_STORE },
      );
    }

    const fields = body as Record<string, unknown>;
    const has = (key: string) => Object.prototype.hasOwnProperty.call(fields, key);
    const updates: Record<string, string | number | null> = {};

    if (has("status")) {
      const status = fields.status;
      if (typeof status !== "string" || !STATUSES.includes(status)) {
        return NextResponse.json(
          { error: "Please choose a valid status" },
          { status: 400, headers: NO_STORE },
        );
      }
      updates.status = status;
    }

    if (has("priority")) {
      const priority = fields.priority;
      if (typeof priority !== "string" || !PRIORITIES.includes(priority)) {
        return NextResponse.json(
          { error: "Please choose a valid priority" },
          { status: 400, headers: NO_STORE },
        );
      }
      updates.priority = priority;
    }

    const supabase = getSupabaseAdmin();

    if (has("assigned_to")) {
      const raw = fields.assigned_to;

      if (raw === null) {
        updates.assigned_to = null;
      } else if (typeof raw === "number") {
        if (!Number.isSafeInteger(raw) || raw < 1) {
          return NextResponse.json(
            { error: "Unknown staff member" },
            { status: 400, headers: NO_STORE },
          );
        }

        const { data: user, error: userError } = await supabase
          .from("users")
          .select("id")
          .eq("id", raw)
          .maybeSingle();

        if (userError) {
          throw userError;
        }

        if (!user) {
          return NextResponse.json(
            { error: "Unknown staff member" },
            { status: 400, headers: NO_STORE },
          );
        }

        updates.assigned_to = raw;
      } else if (typeof raw === "string" && raw.trim() !== "") {
        const { data: user, error: userError } = await supabase
          .from("users")
          .select("id")
          .eq("name", raw.trim())
          .limit(1)
          .maybeSingle();

        if (userError) {
          throw userError;
        }

        if (!user) {
          return NextResponse.json(
            { error: "Unknown staff member" },
            { status: 400, headers: NO_STORE },
          );
        }

        updates.assigned_to = user.id;
      } else {
        return NextResponse.json(
          { error: "Unknown staff member" },
          { status: 400, headers: NO_STORE },
        );
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Nothing to update" },
        { status: 400, headers: NO_STORE },
      );
    }

    const { data, error } = await supabase
      .from("tickets")
      .update(updates)
      .eq("id", ticketId)
      .select()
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
    console.error("Failed to update ticket:", error);
    return NextResponse.json(
      { error: "Could not update ticket" },
      { status: 500, headers: NO_STORE },
    );
  }
}
