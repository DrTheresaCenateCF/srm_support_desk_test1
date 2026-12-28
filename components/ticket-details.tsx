"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import type { Ticket } from "@/lib/tickets";

export function TicketDetails({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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
            setMessage("Ticket not found");
          }
          return;
        }

        if (!response.ok) {
          throw new Error(`Failed to load ticket (${response.status})`);
        }

        const data: Ticket = await response.json();

        if (!cancelled) {
          setTicket(data);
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
      </dl>

      <div className="mt-6 rounded-xl border border-gray-200 p-4">
        <h2 className="text-sm font-medium text-gray-700">Description</h2>
        <p className="mt-2 text-sm text-gray-900">{ticket.description}</p>
      </div>
    </div>
  );
}
