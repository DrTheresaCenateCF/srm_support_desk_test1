import type { TicketPriority } from "@/lib/tickets";

const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High"];

export function checkSuggestion(data: unknown): TicketPriority | null {
  let value: unknown;

  if (typeof data === "string") {
    value = data;
  } else if (typeof data === "object" && data !== null && !Array.isArray(data)) {
    value = (data as { priority?: unknown }).priority;
  } else {
    return null;
  }

  if (typeof value !== "string") {
    return null;
  }

  return PRIORITIES.includes(value as TicketPriority)
    ? (value as TicketPriority)
    : null;
}
