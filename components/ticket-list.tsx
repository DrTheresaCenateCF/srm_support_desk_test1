"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { type Ticket, type TicketStatus } from "@/lib/tickets";

type Filter = "All" | TicketStatus;

const filters: Filter[] = ["All", "Open", "In progress", "Closed"];

export function TicketList() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      try {
        const response = await fetch("/api/tickets", { cache: "no-store" });

        if (!response.ok) {
          throw new Error(`Failed to load tickets (${response.status})`);
        }

        const data: Ticket[] = await response.json();

        if (!cancelled) {
          setTickets(data);
          setLoadError("");
        }
      } catch (error) {
        console.error("Failed to load tickets:", error);
        if (!cancelled) {
          setLoadError("Could not load tickets. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      cancelled = true;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const visibleTickets = tickets.filter(
    (ticket) =>
      (filter === "All" || ticket.status === filter) &&
      ticket.title.toLowerCase().includes(query),
  );

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search tickets"
          aria-label="Search tickets by title"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          {filters.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
        {loading ? (
          <p className="px-4 py-6 text-center text-sm text-gray-600">
            Loading tickets...
          </p>
        ) : loadError ? (
          <p className="px-4 py-6 text-center text-sm text-gray-600">
            {loadError}
          </p>
        ) : visibleTickets.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Title</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {visibleTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="px-4 py-2 text-gray-600">{ticket.id}</td>
                  <td className="px-4 py-2">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {ticket.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {ticket.priority}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="px-4 py-6 text-center text-sm text-gray-600">
            No tickets match your search
          </p>
        )}
      </div>
    </>
  );
}
