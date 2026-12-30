// eslint-disable-next-line @typescript-eslint/no-require-imports
const suggestionTest = require("node:test");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const suggestionAssert = require("node:assert/strict");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { checkSuggestion } = require("./suggestion.ts");

suggestionTest('"High" is kept', () => {
  suggestionAssert.equal(checkSuggestion({ priority: "High" }), "High");
});

suggestionTest('"URGENT" is dropped', () => {
  suggestionAssert.equal(checkSuggestion({ priority: "URGENT" }), null);
});

suggestionTest("no answer gives nothing", () => {
  suggestionAssert.equal(checkSuggestion(null), null);
  suggestionAssert.equal(checkSuggestion(undefined), null);
  suggestionAssert.equal(checkSuggestion({}), null);
});
