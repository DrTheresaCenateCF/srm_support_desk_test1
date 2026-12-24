export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "Low" | "Medium" | "High";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
};

export const tickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in hostel",
    description:
      "Students on the second floor of the hostel cannot connect to the campus WiFi network.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "Computer Lab projector not turning on",
    description:
      "The projector in Computer Lab 2 does not turn on when connected to the podium PC.",
    status: "In progress",
    priority: "Medium",
  },
  {
    id: 103,
    title: "Library air conditioning too cold",
    description:
      "The air conditioning in the reading hall is set too low and makes the area uncomfortable.",
    status: "Open",
    priority: "Low",
  },
  {
    id: 104,
    title: "Chemistry Lab sink leaking",
    description:
      "Water is leaking from the sink in the Chemistry Lab and pooling on the floor.",
    status: "In progress",
    priority: "High",
  },
  {
    id: 105,
    title: "Student portal login issue",
    description:
      "Several students are unable to log in to the student portal with their college credentials.",
    status: "Closed",
    priority: "Medium",
  },
];
