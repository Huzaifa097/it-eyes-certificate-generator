export const MAX_RECIPIENTS = 200;

export const templates = {
  distinction: { name: "Distinction", ink: "#432385", paper: "#faf7f1", serif: true },
  modern: { name: "Modern", ink: "#255d57", paper: "#f3faf6", serif: false },
  laureate: { name: "Laureate", ink: "#874625", paper: "#fff7e9", serif: true },
} as const;

export type Template = keyof typeof templates;

export interface Certificate {
  template: Template;
  institution: string;
  title: string;
  recipient: string;
  achievement: string;
  date: string;
  signatory: string;
  role: string;
  ink: string;
  paper: string;
  font: string;
  logo?: HTMLImageElement;
  signature?: HTMLImageElement;
  background?: HTMLImageElement;
}

export interface Recipient {
  name: string;
  achievement?: string;
  date?: string;
}

export const sample: Certificate = {
  template: "distinction",
  institution: "Northstar Academy",
  title: "Certificate of Completion",
  recipient: "Jordan Lee",
  achievement: "for successfully completing the Digital Skills Foundations programme.",
  date: "2026-06-12",
  signatory: "Morgan Ellis",
  role: "Programme Director",
  ink: templates.distinction.ink,
  paper: templates.distinction.paper,
  font: "",
};

export const blank: Certificate = {
  ...sample, institution: "", recipient: "", achievement: "", date: "", signatory: "", role: "",
};

export const sampleRecipients: Recipient[] = [
  { name: "Jordan Lee" }, { name: "Avery Chen" }, { name: "Riley Patel" },
];

export function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
