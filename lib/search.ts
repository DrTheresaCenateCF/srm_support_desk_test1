export function searchTickets<T extends { title: string }>(
  tickets: T[],
  search: string,
): T[] {
  const query = search.trim().toLowerCase();

  return tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(query),
  );
}
