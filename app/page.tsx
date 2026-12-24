import Link from "next/link";
import { TicketList } from "@/components/ticket-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 bg-white px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-blue-600">Support Desk</h1>
          <p className="mt-2 text-sm text-gray-600">
            Report and track problems for students and staff.
          </p>
        </div>
        <Link
          href="/tickets/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          New Ticket
        </Link>
      </div>

      <TicketList />
    </main>
  );
}
