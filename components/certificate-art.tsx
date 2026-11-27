import { Diamond, Sparkles } from "lucide-react";
import { sampleCertificate, type Template } from "@/lib/certificates";
import { calendarDate, messages, type Locale } from "@/lib/locales";

export function CertificateArt({ locale, template = "distinction" }: { locale: Locale; template?: Template }) {
  const sample = sampleCertificate(locale, template);
  const labels = messages[locale].certificate;
  return <div className={`certificate-art art-${template}`} style={{ color: sample.ink, backgroundColor: sample.paper }} aria-hidden="true">
    <div className="art-frame"><div className="art-frame-inner">
      <div className="art-ornament top-left" /><div className="art-ornament top-right" />
      <div className="art-ornament bottom-left" /><div className="art-ornament bottom-right" />
      <div className="art-seal"><Diamond /><Sparkles /></div>
      <p className="art-school">{sample.institution}</p>
      <p className="art-title">{sample.title}</p>
      <p className="art-presented">{labels.presented}</p>
      <p className="art-recipient">{sample.recipient}</p>
      <p className="art-description">{sample.achievement}</p>
      <div className="art-signatures">
        <div><span>{sample.signatory}</span><small>{sample.role}</small></div>
        <div><span>{calendarDate(sample.date, locale)}</span><small>{labels.awarded}</small></div>
      </div>
    </div></div>
  </div>;
}
