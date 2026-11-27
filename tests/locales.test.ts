import assert from "node:assert/strict";
import test from "node:test";
import { blankCertificate, isTemplate, sampleBatch, sampleCertificate, templates } from "../lib/certificates.ts";
import { parseRecipients } from "../lib/csv.ts";
import { calendarDate, interpolate, localeDirection, messages, resolveLocale } from "../lib/locales.ts";

test("selects English by default and sets direction for both supported locales", () => {
  assert.equal(resolveLocale(undefined), "en");
  assert.equal(resolveLocale("de"), "en");
  assert.equal(resolveLocale("ur"), "ur");
  assert.equal(localeDirection("en"), "ltr");
  assert.equal(localeDirection("ur"), "rtl");
});

test("Urdu samples, date formatting and CSV messages use the selected locale", () => {
  assert.equal(blankCertificate("ur", "horizon").title, "تکمیل کا سرٹیفکیٹ");
  assert.equal(blankCertificate("ur", "horizon").recipient, "");
  assert.equal(sampleCertificate("en").recipient, "Jordan Lee");
  assert.equal(sampleCertificate("ur").recipient, sampleBatch("ur")[0].name);
  assert.equal(calendarDate("2026-06-12", "en"), "June 12, 2026");
  assert.match(calendarDate("2026-06-12", "ur"), /جون/);
  assert.deepEqual(parseRecipients("name,achievement,date\nعائشہ خان,کامیابی,2026-06-12", "ur"), [
    { name: "عائشہ خان", achievement: "کامیابی", date: "2026-06-12" },
  ]);
  assert.throws(() => parseRecipients("name,date\nعائشہ خان,غلط", "ur"), {
    message: interpolate(messages.ur.studio.errors.csvRow, { row: 1 }),
  });
});

test("both new template IDs resolve with localized names and distinct default colours", () => {
  assert.equal(Object.keys(templates).length, 5);
  assert.equal(isTemplate("scholar"), true);
  assert.equal(isTemplate("horizon"), true);
  assert.equal(isTemplate("constructor"), false);
  assert.equal(isTemplate(["scholar"]), false);
  assert.equal(templates.scholar.name.ur, "علمی");
  assert.equal(templates.horizon.name.ur, "افق");
  assert.notEqual(templates.scholar.ink, templates.horizon.ink);
  assert.equal(sampleCertificate("ur", "scholar").paper, templates.scholar.paper);
});
