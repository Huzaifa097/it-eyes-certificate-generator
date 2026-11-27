import { ArrowUpRight, Award } from "lucide-react";
import Link from "next/link";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { messages, type Locale } from "@/lib/locales";

export function Brand({ locale }: { locale: Locale }) {
  const nav = messages[locale].nav;
  return <Link href="/" className="brand" aria-label={nav.brandHome}>
    <span className="brand-icon"><Award size={21} strokeWidth={2} /></span>
    <span><strong dir="ltr">IT Eyes</strong><small>{nav.brand}</small></span>
  </Link>;
}

export function SiteHeader({ locale, studio = false }: { locale: Locale; studio?: boolean }) {
  const nav = messages[locale].nav;
  return <header className="site-header">
    <div className="site-header-inner">
      <Brand locale={locale} />
      <nav aria-label={nav.main}>
        {!studio && <Link href="/#templates" className="desktop-link">{nav.templates}</Link>}
        <Link href="/verify"><span className="desktop-link">{nav.verify}</span><span className="mobile-link">{nav.verifyShort}</span></Link>
      </nav>
      <div className="header-actions">
        <LanguageSwitch locale={locale} />
        <ThemeToggle label={nav.theme} />
        {studio
          ? <Button asChild variant="ghost" className="desktop-link"><Link href="/">{nav.home}</Link></Button>
          : <Button asChild className="desktop-link"><Link href="/studio">{nav.open} <ArrowUpRight className="inline-direction" /></Link></Button>}
      </div>
    </div>
  </header>;
}
