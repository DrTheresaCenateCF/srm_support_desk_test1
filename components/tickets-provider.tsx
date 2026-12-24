"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  tickets as initialTickets,
  type Ticket,
  type TicketPriority,
} from "@/lib/tickets";

type NewTicket = {
  title: string;
  description: string;
  priority: TicketPriority;
};

type TicketsContextValue = {
  tickets: Ticket[];
  addTicket: (ticket: NewTicket) => Ticket;
};

const TicketsContext = createContext<TicketsContextValue | null>(null);

export function TicketsProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(() => [...initialTickets]);

  function addTicket(ticket: NewTicket) {
    const newTicket: Ticket = {
      ...ticket,
      id: Math.max(100, ...tickets.map((item) => item.id)) + 1,
      status: "Open",
    };
    setTickets((current) => [...current, newTicket]);
    return newTicket;
  }

  return (
    <TicketsContext.Provider value={{ tickets, addTicket }}>
      {children}
    </TicketsContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketsContext);
  if (!context) {
    throw new Error("useTickets must be used within a TicketsProvider");
  }
  return context;
}
