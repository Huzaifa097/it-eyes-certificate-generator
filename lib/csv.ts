import Papa from "papaparse";
import { isDate, MAX_RECIPIENTS, type Recipient } from "./certificates.ts";

export function parseRecipients(csv: string): Recipient[] {
  const { data, errors } = Papa.parse<string[]>(csv.replace(/^\uFEFF/, ""), {
    skipEmptyLines: "greedy", delimiter: ",",
  });
  if (errors.length) throw new Error("The CSV contains malformed quoting.");
  const [headers = [], ...rows] = data;
  const fields = headers.map((header) => header.trim().toLowerCase());
  if (!fields.includes("name") || new Set(fields).size !== fields.length) {
    throw new Error("The CSV needs a unique name column and no duplicate headers.");
  }
  if (rows.length < 1 || rows.length > MAX_RECIPIENTS) {
    throw new Error(`Import between 1 and ${MAX_RECIPIENTS} recipients per batch.`);
  }
  return rows.map((row, index) => {
    const name = row[fields.indexOf("name")]?.trim();
    const achievement = row[fields.indexOf("achievement")]?.trim();
    const date = row[fields.indexOf("date")]?.trim();
    if (row.length !== fields.length || !name || name.length > 120 || (achievement?.length ?? 0) > 220 ||
      (date && !isDate(date))) {
      throw new Error(`Check data row ${index + 1}. Use a name up to 120 characters, an achievement up to 220 characters, and a date in YYYY-MM-DD format.`);
    }
    return { name, achievement, date };
  });
}
