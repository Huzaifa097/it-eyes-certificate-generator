import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Download, Code2, Layers3, ShieldCheck, Sparkles, Upload, WandSparkles } from "lucide-react";
import { Brand, SiteHeader } from "@/components/site-header";
import { CertificateArt } from "@/components/certificate-art";
import { Button } from "@/components/ui/button";
import { templates, type Template } from "@/lib/certificates";

const features = [
  { icon: WandSparkles, title: "Make it yours", description: "Add your institution’s logo, signature, fonts and colours. See changes as you edit." },
  { icon: Upload, title: "Issue in batches", description: "Import a class list from CSV and download up to 200 personalised certificates in one ZIP." },
  { icon: ShieldCheck, title: "Verify with a scan", description: "Enable private-by-design QR verification. Anyone with the link can check the certificate ID." },
];

const details: Record<Template, string> = {
  distinction: "Violet · Classic serif", modern: "Evergreen · Contemporary sans", laureate: "Copper · Formal serif",
};

export default function Home() {
  return <>
    <SiteHeader />
    <main>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={15} /> Free &amp; open source</p>
            <h1>Make achievement <em>official.</em></h1>
            <p className="hero-description">A certificate studio for schools, academies, and training teams. Design once, issue to a whole class, and verify awards with a scan.</p>
            <div className="hero-actions">
              <Button asChild size="lg"><Link href="/studio">Create a certificate <ArrowRight /></Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/studio?demo=1">Try the demo</Link></Button>
            </div>
            <a href="#templates" className="hero-note"><ArrowDown size={15} /> Explore the templates</a>
          </div>
          <figure className="hero-visual">
            <div className="hero-art-top"><span><Layers3 size={15} /> Distinction</span><span>Sample certificate</span></div>
            <CertificateArt />
            <figcaption><Download size={14} /> Print-ready PDF &amp; high-resolution PNG</figcaption>
          </figure>
        </div>
      </section>
      <section className="template-section shell" id="templates" aria-labelledby="templates-title">
        <div className="section-heading">
          <div><p className="eyebrow">The template library</p><h2 id="templates-title">Start with a design.</h2></div>
          <p>Choose a style for your occasion, then make it your own in the studio.</p>
        </div>
        <div className="template-grid">
          {(Object.entries(templates) as [Template, (typeof templates)[Template]][]).map(([key, template]) =>
            <Link key={key} className="template-card" href={`/studio?template=${key}`}>
              <div className="template-art"><CertificateArt template={key} /></div>
              <div className="template-info"><div><h3>{template.name}</h3><p>{details[key]}</p></div><ArrowUpRight size={19} /></div>
            </Link>)}
        </div>
      </section>
      <section className="workflow">
        <div className="shell">
          <div className="section-heading"><div><p className="eyebrow">From design to delivery</p><h2>Built for your next cohort.</h2></div></div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, description }) => <article className="feature" key={title}>
              <span className="feature-icon"><Icon size={21} /></span><h3>{title}</h3><p>{description}</p>
            </article>)}
          </div>
        </div>
      </section>
    </main>
    <footer className="shell footer"><Brand /><span><Code2 size={16} /> Open source · MIT License</span><Link href="/verify">Verify a certificate <ArrowUpRight size={15} /></Link></footer>
  </>;
}
