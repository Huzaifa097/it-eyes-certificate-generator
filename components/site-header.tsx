import { ArrowUpRight, Award } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function Brand() {
  return <Link href="/" className="brand" aria-label="IT Eyes home">
    <span className="brand-icon"><Award size={21} strokeWidth={2} /></span>
    <span><strong>IT Eyes</strong><small>Certificate Generator</small></span>
  </Link>;
}

export function SiteHeader({ studio = false }: { studio?: boolean }) {
  return <header className="site-header">
    <div className="site-header-inner">
      <Brand />
      <nav aria-label="Main navigation">
        {!studio && <Link href="/#templates" className="desktop-link">Templates</Link>}
        <Link href="/verify">Verify<span className="desktop-link"> certificate</span></Link>
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        {studio
          ? <Button asChild variant="ghost" className="desktop-link"><Link href="/">Home</Link></Button>
          : <Button asChild className="desktop-link"><Link href="/studio">Open studio <ArrowUpRight /></Link></Button>}
      </div>
    </div>
  </header>;
}
