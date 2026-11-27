import { Diamond, Sparkles } from "lucide-react";
import type { Template } from "@/lib/certificates";

export function CertificateArt({ template = "distinction" }: { template?: Template }) {
  return <div className={`certificate-art art-${template}`} aria-hidden="true">
    <div className="art-frame"><div className="art-frame-inner">
      <div className="art-ornament top-left" /><div className="art-ornament top-right" />
      <div className="art-ornament bottom-left" /><div className="art-ornament bottom-right" />
      <div className="art-seal"><Diamond /><Sparkles /></div>
      <p className="art-school">Northstar Academy</p>
      <p className="art-title">Certificate of Completion</p>
      <p className="art-presented">Proudly presented to</p>
      <p className="art-recipient">Jordan Lee</p>
      <p className="art-description">for successfully completing the Digital Skills Foundations programme.</p>
      <div className="art-signatures">
        <div><span>Morgan Ellis</span><small>Programme Director</small></div>
        <div><span>June 12, 2026</span><small>Date awarded</small></div>
      </div>
    </div></div>
  </div>;
}
