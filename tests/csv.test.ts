import assert from "node:assert/strict";
import test from "node:test";
import { parseRecipients } from "../lib/csv.ts";
import { isDate, MAX_RECIPIENTS } from "../lib/certificates.ts";

test("imports Unicode, quoted commas, BOM, whitespace and optional columns", () => {
  assert.deepEqual(parseRecipients('\uFEFF Name ,achievement,date,ignored\r\n"  李, José  ","Research, methods",2024-02-29,private\r\n'), [
    { name: "李, José", achievement: "Research, methods", date: "2024-02-29" },
  ]);
});

test("rejects malformed rows and invalid dates", () => {
  for (const csv of ["email\na@example.test", "name,NAME\na,b", 'name\n"unclosed', "name,date\nJordan", "name,date\nJordan,2026-02-29"]) {
    assert.throws(() => parseRecipients(csv));
  }
  assert.equal(isDate("2026-04-31"), false);
});

test("requires at least one recipient and enforces the batch limit", () => {
  assert.throws(() => parseRecipients("name\n"));
  const rows = Array.from({ length: MAX_RECIPIENTS }, (_, index) => `Person ${index}`).join("\n");
  assert.equal(parseRecipients(`name\n${rows}`).length, MAX_RECIPIENTS);
  assert.throws(() => parseRecipients(`name\n${rows}\nOverflow`));
});
