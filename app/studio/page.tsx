import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Studio } from "@/components/studio";
import { templates, type Template } from "@/lib/certificates";

export const metadata: Metadata = { title: "Certificate Studio" };

export default async function StudioPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { template, demo } = await searchParams;
  const initialTemplate = typeof template === "string" && Object.hasOwn(templates, template) ? template as Template : "distinction";
  return <>
    <SiteHeader studio />
    <Studio key={`${initialTemplate}-${demo === "1"}`} initialTemplate={initialTemplate} initialDemo={demo === "1"} />
  </>;
}
