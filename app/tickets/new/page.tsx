"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTickets } from "@/components/tickets-provider";
import type { TicketPriority } from "@/lib/tickets";

export default function NewTicketPage() {
  const router = useRouter();
  const { addTicket } = useTickets();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim() === "") {
      setError("Please enter a title");
      return;
    }

    addTicket({
      title: title.trim(),
      description,
      priority,
    });
    router.push("/");
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 bg-white px-6 py-10">
      <h1 className="text-2xl font-semibold text-blue-600">New Ticket</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-sm">
        <div>
          <label htmlFor="title" className="block font-medium text-gray-700">
            Title
          </label>
          <div className="mt-1 flex items-center gap-3">
            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError("");
              }}
              className="w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
            />
            {error && (
              <span className="text-red-600" role="alert">
                {error}
              </span>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block font-medium text-gray-700"
          >
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="priority" className="block font-medium text-gray-700">
            Priority
          </label>
          <select
            id="priority"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as TicketPriority)
            }
            className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white"
        >
          Submit
        </button>
      </form>
    </main>
  );
}
