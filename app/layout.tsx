import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { cookies } from "next/headers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "IT Eyes Certificate Generator", template: "%s · IT Eyes" },
  description: "Design, issue, and verify professional certificates with a free, open-source studio.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = (await cookies()).get("theme")?.value;
  return (
    <html lang="en" data-theme={theme === "dark" || theme === "light" ? theme : undefined} className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
