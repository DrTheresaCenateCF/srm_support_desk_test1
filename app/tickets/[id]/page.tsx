import { Suspense } from "react";
import Link from "next/link";
import { TicketDetails } from "@/components/ticket-details";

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
        <TicketDetailsFromParams params={params} />
      </Suspense>
    </main>
  );
}

async function TicketDetailsFromParams({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketDetails id={id} />;
}
