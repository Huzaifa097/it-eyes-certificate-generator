import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { cookies } from "next/headers";
import "@fontsource/noto-sans-arabic/arabic-400.css";
import "@fontsource/noto-sans-arabic/arabic-700.css";
import { localeDirection, messages, resolveLocale } from "@/lib/locales";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = resolveLocale((await cookies()).get("locale")?.value);
  const text = messages[locale];
  return {
    title: { default: `IT Eyes · ${text.nav.brand}`, template: "%s · IT Eyes" },
    description: text.home.description,
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const store = await cookies();
  const theme = store.get("theme")?.value;
  const locale = resolveLocale(store.get("locale")?.value);
  return (
    <html lang={locale} dir={localeDirection(locale)} data-theme={theme === "dark" || theme === "light" ? theme : undefined} className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
