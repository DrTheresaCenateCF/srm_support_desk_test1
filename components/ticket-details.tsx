"use client";

import { useTickets } from "@/components/tickets-provider";
import { StatusBadge } from "@/components/status-badge";

export function TicketDetails({ id }: { id: string }) {
  const { tickets } = useTickets();
  const ticket = tickets.find((item) => String(item.id) === id);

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
