import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Verification } from "@/components/verification";

export const metadata: Metadata = { title: "Verify a certificate", robots: { index: false, follow: false } };

export default function VerifyPage() {
  return <><SiteHeader studio /><Verification /></>;
}
