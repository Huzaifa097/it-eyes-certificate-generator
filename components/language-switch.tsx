"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { messages, resolveLocale, type Locale } from "@/lib/locales";

export function LanguageSwitch({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return <select
    className="language-switch"
    aria-label={messages[locale].nav.language}
    value={locale}
    disabled={pending}
    onChange={(event) => {
      const next = resolveLocale(event.target.value);
      document.cookie = `locale=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
      startTransition(() => router.refresh());
    }}
  >
    <option lang="en" dir="ltr" value="en">English</option>
    <option lang="ur" dir="rtl" value="ur">اردو</option>
  </select>;
}
