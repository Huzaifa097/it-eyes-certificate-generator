import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Download, Code2, Layers3, ShieldCheck, Sparkles, Upload, WandSparkles } from "lucide-react";
import { Brand, SiteHeader } from "@/components/site-header";
import { CertificateArt } from "@/components/certificate-art";
import { Button } from "@/components/ui/button";
import { isTemplate, templates } from "@/lib/certificates";
import { messages } from "@/lib/locales";
import { getLocale } from "@/lib/request-locale";

const featureIcons = [WandSparkles, Upload, ShieldCheck];

export default async function Home() {
  const locale = await getLocale();
  const { home, nav } = messages[locale];
  return <>
    <SiteHeader locale={locale} />
    <main>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={15} /> {home.badge}</p>
            <h1>{home.title} <em>{home.emphasis}</em></h1>
            <p className="hero-description">{home.description}</p>
            <div className="hero-actions">
              <Button asChild size="lg"><Link href="/studio">{home.create} <ArrowRight className="inline-direction" /></Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/studio?demo=1">{home.demo}</Link></Button>
            </div>
            <a href="#templates" className="hero-note"><ArrowDown size={15} /> {home.explore}</a>
          </div>
          <figure className="hero-visual">
            <div className="hero-art-top"><span><Layers3 size={15} /> {templates.distinction.name[locale]}</span><span>{home.sample}</span></div>
            <CertificateArt locale={locale} />
            <figcaption><Download size={14} /> {home.media}</figcaption>
          </figure>
        </div>
      </section>
      <section className="template-section shell" id="templates" aria-labelledby="templates-title">
        <div className="section-heading">
          <div><p className="eyebrow">{home.library}</p><h2 id="templates-title">{home.start}</h2></div>
          <p>{home.choose}</p>
        </div>
        <div className="template-grid">
          {Object.keys(templates).filter(isTemplate).map((key) =>
            <Link key={key} className="template-card" href={`/studio?template=${key}`}>
              <div className="template-art"><CertificateArt locale={locale} template={key} /></div>
              <div className="template-info"><div><h3>{templates[key].name[locale]}</h3><p>{templates[key].description[locale]}</p></div><ArrowUpRight className="inline-direction" size={19} /></div>
            </Link>)}
        </div>
      </section>
      <section className="workflow">
        <div className="shell">
          <div className="section-heading"><div><p className="eyebrow">{home.workflow}</p><h2>{home.cohort}</h2></div></div>
          <div className="feature-grid">
            {home.features.map(({ title, description }, index) => {
              const Icon = featureIcons[index];
              return <article className="feature" key={title}>
                <span className="feature-icon"><Icon size={21} /></span><h3>{title}</h3><p>{description}</p>
              </article>;
            })}
          </div>
        </div>
      </section>
    </main>
    <footer className="shell footer"><Brand locale={locale} /><span><Code2 size={16} /> {home.license}</span><Link href="/verify">{nav.verify} <ArrowUpRight className="inline-direction" size={15} /></Link></footer>
  </>;
}
