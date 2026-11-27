import { messages, type Locale } from "./locales.ts";

export const MAX_RECIPIENTS = 200;

export const templates = {
  distinction: {
    name: { en: "Distinction", ur: "امتیاز" },
    description: { en: "Violet · Classic serif", ur: "بنفشی · کلاسیکی" },
    ink: "#432385", paper: "#faf7f1", serif: true,
  },
  modern: {
    name: { en: "Modern", ur: "جدید" },
    description: { en: "Evergreen · Contemporary sans", ur: "سبز · عصری" },
    ink: "#255d57", paper: "#f3faf6", serif: false,
  },
  laureate: {
    name: { en: "Laureate", ur: "انعام یافتہ" },
    description: { en: "Copper · Formal serif", ur: "تانبئی · رسمی" },
    ink: "#874625", paper: "#fff7e9", serif: true,
  },
  scholar: {
    name: { en: "Scholar", ur: "علمی" },
    description: { en: "Navy · Academic double rule", ur: "گہرا نیلا · دوہرا علمی حاشیہ" },
    ink: "#183a60", paper: "#f3f7fc", serif: true,
  },
  horizon: {
    name: { en: "Horizon", ur: "افق" },
    description: { en: "Burgundy · Geometric accents", ur: "عنابی · ہندسی نقش" },
    ink: "#722d49", paper: "#fff6f7", serif: false,
  },
} as const;

export type Template = keyof typeof templates;

export function isTemplate(value: unknown): value is Template {
  return typeof value === "string" && Object.hasOwn(templates, value);
}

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

export function sampleCertificate(locale: Locale, template: Template = "distinction"): Certificate {
  const { ink, paper } = templates[template];
  const content = locale === "ur"
    ? {
      institution: "مثالی اکیڈمی", recipient: "عائشہ خان",
      achievement: "ڈیجیٹل مہارتوں کا بنیادی تربیتی پروگرام کامیابی سے مکمل کرنے پر۔",
      signatory: "مریم علی", role: "پروگرام کی نگران",
    }
    : {
      institution: "Northstar Academy", recipient: "Jordan Lee",
      achievement: "for successfully completing the Digital Skills Foundations programme.",
      signatory: "Morgan Ellis", role: "Programme Director",
    };
  return { ...content, template, ink, paper, title: messages[locale].certificate.title, date: "2026-06-12", font: "" };
}

export function blankCertificate(locale: Locale, template: Template): Certificate {
  return {
    ...sampleCertificate(locale, template),
    institution: "", recipient: "", achievement: "", date: "", signatory: "", role: "",
  };
}

export function sampleBatch(locale: Locale): Recipient[] {
  const names = locale === "ur" ? ["عائشہ خان", "علی رضا", "نور فاطمہ"] : ["Jordan Lee", "Avery Chen", "Riley Patel"];
  return names.map((name) => ({ name }));
}

export function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
