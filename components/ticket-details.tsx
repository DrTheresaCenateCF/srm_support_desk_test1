"use client";

import { useEffect, useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/status-badge";
import type {
  StaffUser,
  Ticket,
  TicketPriority,
  TicketReply,
  TicketStatus,
} from "@/lib/tickets";

type TicketResponse = Ticket & {
  replies?: TicketReply[];
  users?: StaffUser[];
};

const STATUS_OPTIONS: TicketStatus[] = ["Open", "In progress", "Closed"];
const PRIORITY_OPTIONS: TicketPriority[] = ["Low", "Medium", "High"];

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

export function TicketDetails({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [replies, setReplies] = useState<TicketReply[]>([]);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState<TicketStatus>("Open");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [replyBody, setReplyBody] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyError, setReplyError] = useState("");

  const [suggestLoading, setSuggestLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<TicketPriority | null>(null);
  const [usingSuggestion, setUsingSuggestion] = useState(false);
  const [suggestMessage, setSuggestMessage] = useState("");
  const [suggestError, setSuggestError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTicket() {
      try {
        const response = await fetch(`/api/tickets/${id}`, {
          cache: "no-store",
        });

        if (response.status === 404) {
          if (!cancelled) {
            setTicket(null);
            setReplies([]);
            setUsers([]);
            setMessage("Ticket not found");
          }
          return;
        }

        if (!response.ok) {
          throw new Error(`Failed to load ticket (${response.status})`);
        }

        const data: TicketResponse = await response.json();

        if (!cancelled) {
          setTicket(data);
          setReplies(data.replies ?? []);
          setUsers(data.users ?? []);
          setStatus(data.status);
          setPriority(data.priority);
          setAssignedTo(
            data.assigned_to === null || data.assigned_to === undefined
              ? ""
              : String(data.assigned_to),
          );
          setMessage("");
        }
      } catch (error) {
        console.error("Failed to load ticket:", error);
        if (!cancelled) {
          setTicket(null);
          setMessage("Could not load ticket. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTicket();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveMessage("");
    setSaveError("");

    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          status,
          priority,
          assigned_to: assignedTo === "" ? null : Number(assignedTo),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not update ticket");
      }

      setTicket((previous) => (previous ? { ...previous, ...data } : previous));
      setStatus(data.status);
      setPriority(data.priority);
      setAssignedTo(
        data.assigned_to === null || data.assigned_to === undefined
          ? ""
          : String(data.assigned_to),
      );
      setSaveMessage("Ticket updated.");
    } catch (error) {
      console.error("Failed to update ticket:", error);
      setSaveError(
        error instanceof Error
          ? error.message
          : "Could not update ticket. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReplyMessage("");
    setReplyError("");

    if (replyBody.trim() === "") {
      setReplyError("Please enter a reply");
      return;
    }

    setReplySending(true);

    try {
      const response = await fetch(`/api/tickets/${id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ body: replyBody }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not send reply");
      }

      if (data && typeof data.id === "number") {
        setReplies((previous) => [
          ...previous,
          {
            id: data.id,
            ticket_id: data.ticket_id,
            body: data.body,
            created_at: data.created_at,
          },
        ]);
      }

      setReplyBody("");
      if (data?.emailFailed) {
        setReplyMessage(
          "Reply saved, but the notification email could not be sent.",
        );
      } else {
        setReplyMessage("Reply sent.");
      }
    } catch (error) {
      console.error("Failed to send reply:", error);
      setReplyError(
        error instanceof Error
          ? error.message
          : "Could not send reply. Please try again.",
      );
    } finally {
      setReplySending(false);
    }
  }

  async function handleSuggest() {
    setSuggestLoading(true);
    setSuggestion(null);
    setSuggestMessage("");
    setSuggestError("");

    try {
      const response = await fetch(`/api/tickets/${id}/suggest`, {
        method: "POST",
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not get a priority suggestion.");
      }

      if (data?.priority) {
        setSuggestion(data.priority as TicketPriority);
      } else {
        setSuggestError("AI did not return a valid priority.");
      }
    } catch (error) {
      console.error("Failed to get suggestion:", error);
      setSuggestError(
        error instanceof Error
          ? error.message
          : "Could not get a priority suggestion. Please try again.",
      );
    } finally {
      setSuggestLoading(false);
    }
  }

  async function handleUseSuggestion() {
    if (!suggestion) {
      return;
    }

    const chosen = suggestion;
    setUsingSuggestion(true);
    setSuggestMessage("");
    setSuggestError("");

    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ priority: chosen }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not save priority");
      }

      setTicket((previous) => (previous ? { ...previous, ...data } : previous));
      setPriority(chosen);
      setSuggestion(null);
      setSuggestMessage(`Priority saved as ${chosen}.`);
    } catch (error) {
      console.error("Failed to use suggestion:", error);
      setSuggestError(
        error instanceof Error
          ? error.message
          : "Could not save priority. Please try again.",
      );
    } finally {
      setUsingSuggestion(false);
    }
  }

  if (loading) {
    return <p className="mt-6 text-sm text-gray-600">Loading ticket...</p>;
  }

  if (message === "Ticket not found") {
    return <p className="mt-6 text-sm text-gray-900">Ticket not found</p>;
  }

  if (message) {
    return <p className="mt-6 text-sm text-gray-600">{message}</p>;
  }

  if (!ticket) {
    return <p className="mt-6 text-sm text-gray-900">Ticket not found</p>;
  }

  const assignedUser = users.find((user) => user.id === ticket.assigned_to);

  return (
    <div className="mt-6">
      <h1 className="text-2xl font-semibold text-gray-900">{ticket.title}</h1>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex gap-2">
          <dt className="font-medium text-gray-700">Status:</dt>
          <dd>
            <StatusBadge status={ticket.status} />
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-medium text-gray-700">Priority:</dt>
          <dd className="font-bold text-gray-900">{ticket.priority}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-medium text-gray-700">Assigned to:</dt>
          <dd className="text-gray-900">
            {assignedUser ? assignedUser.name : "Nobody"}
          </dd>
        </div>
      </dl>

      <div className="mt-6 rounded-xl border border-gray-200 p-4">
        <h2 className="text-sm font-medium text-gray-700">Description</h2>
        <p className="mt-2 text-sm text-gray-900">{ticket.description}</p>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4">
        <h2 className="text-sm font-medium text-gray-700">
          Work on this ticket
        </h2>

        <form onSubmit={handleSave} className="mt-4 space-y-4 text-sm">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="ticket-status"
                className="block font-medium text-gray-700"
              >
                Status
              </label>
              <select
                id="ticket-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as TicketStatus)
                }
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-priority"
                className="block font-medium text-gray-700"
              >
                Priority
              </label>
              <select
                id="ticket-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TicketPriority)
                }
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-assigned"
                className="block font-medium text-gray-700"
              >
                Assigned to
              </label>
              <select
                id="ticket-assigned"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Nobody</option>
                {users.map((user) => (
                  <option key={user.id} value={String(user.id)}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
            {saveMessage && (
              <span className="text-gray-600" role="status">
                {saveMessage}
              </span>
            )}
            {saveError && (
              <span className="text-red-600" role="alert">
                {saveError}
              </span>
            )}
          </div>
        </form>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-gray-700">
              Suggest priority
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Ask AI for a priority suggestion. Nothing is saved until you click
              Use.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSuggest}
            disabled={suggestLoading}
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 disabled:opacity-60"
          >
            {suggestLoading ? "Suggesting..." : "Suggest"}
          </button>
        </div>

        {suggestMessage && (
          <p className="mt-3 text-sm text-gray-700" role="status">
            {suggestMessage}
          </p>
        )}
        {suggestError && (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {suggestError}
          </p>
        )}
        {suggestion && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-gray-700">
              Suggested priority:{" "}
              <strong className="text-gray-900">{suggestion}</strong>
            </span>
            <button
              type="button"
              onClick={handleUseSuggestion}
              disabled={usingSuggestion}
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white disabled:opacity-60"
            >
              {usingSuggestion ? "Saving..." : "Use"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4">
        <h2 className="text-sm font-medium text-gray-700">Replies</h2>

        <form onSubmit={handleReply} className="mt-3 space-y-3 text-sm">
          <div>
            <label
              htmlFor="ticket-reply"
              className="block font-medium text-gray-700"
            >
              Reply
            </label>
            <textarea
              id="ticket-reply"
              value={replyBody}
              onChange={(event) => setReplyBody(event.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={replySending}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-60"
            >
              {replySending ? "Sending..." : "Send"}
            </button>
            {replyMessage && (
              <span className="text-gray-600" role="status">
                {replyMessage}
              </span>
            )}
            {replyError && (
              <span className="text-red-600" role="alert">
                {replyError}
              </span>
            )}
          </div>
        </form>

        <div className="mt-5 border-t border-gray-200 pt-4">
          <h3 className="text-sm font-medium text-gray-700">Old replies</h3>
          {replies.length === 0 ? (
            <p className="mt-2 text-sm text-gray-600">No replies yet.</p>
          ) : (
            <ul className="mt-2 space-y-3">
              {replies.map((reply) => (
                <li
                  key={reply.id}
                  className="rounded-lg bg-gray-50 p-3 text-sm"
                >
                  <p className="whitespace-pre-wrap text-gray-900">
                    {reply.body}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {formatDate(reply.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
