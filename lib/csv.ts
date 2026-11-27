import { interpolate, messages, type Locale } from "./locales.ts";
import Papa from "papaparse";
import { isDate, MAX_RECIPIENTS, type Recipient } from "./certificates.ts";

export function parseRecipients(csv: string, locale: Locale = "en"): Recipient[] {
  const text = messages[locale].studio.errors;
  const { data, errors } = Papa.parse<string[]>(csv.replace(/^\uFEFF/, ""), {
    skipEmptyLines: "greedy", delimiter: ",",
  });
  if (errors.length) throw new Error(text.csvQuotes);
  const [headers = [], ...rows] = data;
  const fields = headers.map((header) => header.trim().toLowerCase());
  if (!fields.includes("name") || new Set(fields).size !== fields.length) {
    throw new Error(text.csvFields);
  }
  if (rows.length < 1 || rows.length > MAX_RECIPIENTS) {
    throw new Error(interpolate(text.csvCount, { max: MAX_RECIPIENTS }));
  }
  return rows.map((row, index) => {
    const name = row[fields.indexOf("name")]?.trim();
    const achievement = row[fields.indexOf("achievement")]?.trim();
    const date = row[fields.indexOf("date")]?.trim();
    if (row.length !== fields.length || !name || name.length > 120 || (achievement?.length ?? 0) > 220 ||
      (date && !isDate(date))) {
      throw new Error(interpolate(text.csvRow, { row: index + 1 }));
    }
    return { name, achievement, date };
  });
}
