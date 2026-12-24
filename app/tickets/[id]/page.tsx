import { Suspense } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { tickets } from "@/lib/tickets";

export default function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 bg-white px-6 py-10">
      <Link
        href="/"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Back to list
      </Link>

      <Suspense fallback={null}>
        <TicketDetails params={params} />
      </Suspense>
    </main>
  );
}

async function TicketDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
