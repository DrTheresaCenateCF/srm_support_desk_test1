// eslint-disable-next-line @typescript-eslint/no-require-imports
const searchTest = require("node:test");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const searchAssert = require("node:assert/strict");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { searchTickets } = require("./search.ts");

const tickets = [
  {
    id: 101,
    title: "WiFi not working in hostel",
    description: "Students cannot connect to the campus WiFi network.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "Computer Lab projector not turning on",
    description: "The projector in Computer Lab 2 does not turn on.",
    status: "In progress",
    priority: "Medium",
  },
  {
    id: 103,
    title: "Library air conditioning too cold",
    description: "The air conditioning in the reading hall is too cold.",
    status: "Open",
    priority: "Low",
  },
];

searchTest('searching "lab" finds only the ticket with "Lab" in its title', () => {
  const results = searchTickets(tickets, "lab");

  searchAssert.equal(results.length, 1);
  searchAssert.equal(results[0].id, 102);
  searchAssert.equal(results[0].title, "Computer Lab projector not turning on");
});
