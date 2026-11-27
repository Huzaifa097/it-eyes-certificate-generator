import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Studio } from "@/components/studio";
import { isTemplate } from "@/lib/certificates";
import { messages } from "@/lib/locales";
import { getLocale } from "@/lib/request-locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].studio.studio };
}

export default async function StudioPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ template, demo }, locale] = await Promise.all([searchParams, getLocale()]);
  const initialTemplate = isTemplate(template) ? template : "distinction";
  return <>
    <SiteHeader locale={locale} studio />
    <Studio key={`${initialTemplate}-${demo === "1"}`} locale={locale} initialTemplate={initialTemplate} initialDemo={demo === "1"} />
  </>;
}
