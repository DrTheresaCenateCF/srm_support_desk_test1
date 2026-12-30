export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "Low" | "Medium" | "High";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to?: number | null;
};

export type TicketReply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};

export type StaffUser = {
  id: number;
  name: string;
};
