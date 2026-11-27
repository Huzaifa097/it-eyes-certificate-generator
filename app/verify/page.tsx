import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Verification } from "@/components/verification";

import { messages } from "@/lib/locales";
import { getLocale } from "@/lib/request-locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages[await getLocale()].verify.title, robots: { index: false, follow: false } };
}

export default async function VerifyPage() {
  const locale = await getLocale();
  return <><SiteHeader locale={locale} studio /><Verification locale={locale} /></>;
}
