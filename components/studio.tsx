"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowDownToLine, ArrowUpRight, Check, FileSpreadsheet, ImagePlus, Layers3, Palette, PenLine, ScanLine, Sparkles, Type, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blank, isDate, MAX_RECIPIENTS, sample, sampleRecipients, templates, type Certificate, type Recipient, type Template } from "@/lib/certificates";
import { parseRecipients } from "@/lib/csv";
import { createDownloads, createRecord, type ExportFormat } from "@/lib/export";
import { drawCertificate } from "@/lib/render";

type ImageField = "logo" | "signature" | "background";
const imageTypes = ["image/png", "image/jpeg", "image/webp"];
const fields = [
  ["institution", "Institution", "Northstar Academy", 120],
  ["title", "Certificate title", "Certificate of Completion", 120],
  ["recipient", "Recipient name", "Jordan Lee", 120],
  ["signatory", "Signatory name", "Morgan Ellis", 100],
  ["role", "Signatory role", "Programme Director", 100],
] as const;

function withTemplate(data: Certificate, template: Template): Certificate {
  return { ...data, template, ink: templates[template].ink, paper: templates[template].paper };
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <section className="studio-section"><h2>{icon}{title}</h2>{children}</section>;
}

export function Studio({ initialTemplate, initialDemo }: { initialTemplate: Template; initialDemo: boolean }) {
  const [data, setData] = useState(() => withTemplate(initialDemo ? sample : blank, initialTemplate));
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [tab, setTab] = useState<"content" | "design" | "recipients">("content");
  const [demo, setDemo] = useState(initialDemo);
  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [verification, setVerification] = useState(false);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingUploads, setPendingUploads] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fontFace = useRef<FontFace | null>(null);
  const uploadVersions = useRef({ logo: 0, signature: 0, background: 0, font: 0, csv: 0 });
  const attempt = useRef<{ data: Certificate; recipients: Recipient[]; records: ReturnType<typeof createRecord>[] } | null>(null);
  const count = recipients.length || 1;
  const selected = recipients[previewIndex];
  const previewName = selected?.name || data.recipient;

  useEffect(() => {
    if (canvas.current) drawCertificate(canvas.current, {
      ...data, recipient: previewName, achievement: selected?.achievement || data.achievement, date: selected?.date || data.date,
    });
  }, [data, previewName, selected]);
  useEffect(() => () => {
    if (fontFace.current) document.fonts.delete(fontFace.current);
    const versions = uploadVersions.current;
    for (const field of Object.keys(versions) as (keyof typeof versions)[]) versions[field]++;
  }, []);

  function update<K extends keyof Certificate>(field: K, value: Certificate[K]) {
    setData((previous) => ({ ...previous, [field]: value }));
  }

  function loadSample() {
    uploadVersions.current.csv++;
    setData((previous) => ({ ...previous, ...withTemplate(sample, previous.template), font: previous.font }));
    setRecipients([]);
    setPreviewIndex(0);
    setDemo(true);
    setVerification(false);
    setKey("");
    setError("");
    setProgress("");
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>, field: ImageField) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const version = ++uploadVersions.current[field];
    setError("");
    if (!imageTypes.includes(file.type) || file.size > 5_000_000) {
      setError("Choose a PNG, JPEG or WebP image under 5 MB.");
      return;
    }
    setPendingUploads((count) => count + 1);
    const url = URL.createObjectURL(file);
    try {
      const image = new window.Image();
      image.src = url;
      await image.decode();
      if (image.naturalWidth > 5000 || image.naturalHeight > 5000) throw new Error();
      if (version === uploadVersions.current[field]) update(field, image);
    } catch {
      if (version === uploadVersions.current[field]) setError("The image could not be loaded. Use an image up to 5000 × 5000 pixels.");
    } finally {
      URL.revokeObjectURL(url);
      setPendingUploads((count) => count - 1);
    }
  }

  async function uploadFont(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const version = ++uploadVersions.current.font;
    setError("");
    if (!/\.(woff2?|ttf|otf)$/i.test(file.name) || file.size > 5_000_000) {
      setError("Choose a WOFF, WOFF2, TTF or OTF font under 5 MB.");
      return;
    }
    setPendingUploads((count) => count + 1);
    try {
      const font = await new FontFace(`CertificateFont-${crypto.randomUUID()}`, await file.arrayBuffer()).load();
      if (version !== uploadVersions.current.font) return;
      if (fontFace.current) document.fonts.delete(fontFace.current);
      fontFace.current = font;
      document.fonts.add(font);
      update("font", font.family);
    } catch {
      if (version === uploadVersions.current.font) setError("The font could not be loaded.");
    } finally {
      setPendingUploads((count) => count - 1);
    }
  }

  async function importCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const version = ++uploadVersions.current.csv;
    setError("");
    setPendingUploads((count) => count + 1);
    try {
      if (file.size > 250_000) throw new Error("Choose a CSV file under 250 KB.");
      const imported = parseRecipients(await file.text());
      if (version !== uploadVersions.current.csv) return;
      setRecipients(imported);
      setPreviewIndex(0);
      setDemo(false);
      setProgress("");
    } catch (problem) {
      if (version === uploadVersions.current.csv) setError(problem instanceof Error ? problem.message : "Unable to read this CSV.");
    } finally {
      setPendingUploads((count) => count - 1);
    }
  }

  async function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || pendingUploads) return;
    setError("");
    setProgress("");
    const batch = recipients.length ? recipients : [{ name: data.recipient.trim() }];
    if (!data.institution.trim() || !data.title.trim() || batch.some((person) => !person.name ||
      !isDate(person.date || data.date))) {
      setError("Enter an institution, title, recipient name and valid award date for each certificate.");
      return;
    }
    if (verification && !/^[0-9a-f]{64}$/.test(key.trim())) {
      setError("Enter the 64-character issuer key to register verification records.");
      return;
    }

    setBusy(true);
    setProgress("Preparing export…");
    const prior = attempt.current;
    const records = verification && prior?.data === data && prior.recipients === recipients
      ? prior.records : batch.map(createRecord);
    if (verification) attempt.current = { data, recipients, records };
    try {
      const file = await createDownloads(data, batch, records, format, verification ? location.origin : null,
        (done) => setProgress(`Rendered ${done} of ${batch.length}`));
      if (verification) {
        setProgress("Registering verification records…");
        const response = await fetch("/api/certificates", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key.trim()}` },
          body: JSON.stringify(records),
        });
        const result = await response.json();
        if (!response.ok) {
          if (response.status === 409) attempt.current = null;
          throw new Error(result.error || "Could not register verification records.");
        }
      }
      const url = URL.createObjectURL(file.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setProgress(`Download ready · ${batch.length} ${batch.length === 1 ? "certificate" : "certificates"}`);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not generate certificates.");
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  return <main className="studio-shell">
    <div className="studio-heading">
      <div><p className="eyebrow"><Layers3 size={15} /> Certificate studio</p><h1>Build your certificate.</h1><p>Design, personalise and export in one workspace.</p></div>
      <Button type="button" variant="outline" onClick={loadSample} disabled={busy}><Sparkles /> Load sample</Button>
    </div>
    <form className="studio-grid" onSubmit={download}>
      <fieldset className="studio-controls" disabled={busy}>
        <legend className="sr-only">Certificate settings</legend>
        <div className="studio-tabs" role="group" aria-label="Editor sections">
          {([{ id: "content", label: "Content", icon: PenLine }, { id: "design", label: "Design", icon: Palette },
            { id: "recipients", label: "Recipients", icon: Users }] as const).map(({ id, label, icon: Icon }) =>
            <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}><Icon size={15} />{label}</button>)}
        </div>
        {tab === "content" && <Section icon={<PenLine size={17} />} title="Certificate details">
          {fields.slice(0, 3).map(([field, label, placeholder, limit]) => <Field key={field} label={label}>
            <Input value={data[field]} placeholder={placeholder} maxLength={limit}
              disabled={field === "recipient" && !!recipients.length} onChange={(event) => update(field, event.target.value)} />
          </Field>)}
          <Field label="Achievement"><textarea value={data.achievement} maxLength={220} placeholder="Describe what the recipient achieved."
            onChange={(event) => update("achievement", event.target.value)} /></Field>
          <Field label="Date awarded"><Input type="date" value={data.date} onChange={(event) => update("date", event.target.value)} /></Field>
          {fields.slice(3).map(([field, label, placeholder, limit]) => <Field key={field} label={label}>
            <Input value={data[field]} placeholder={placeholder} maxLength={limit} onChange={(event) => update(field, event.target.value)} />
          </Field>)}
        </Section>}
        {tab === "design" && <Section icon={<Palette size={17} />} title="Design settings">
          <Field label="Template"><select value={data.template} onChange={(event) => setData(withTemplate(data, event.target.value as Template))}>
            {Object.entries(templates).map(([id, template]) => <option key={id} value={id}>{template.name}</option>)}
          </select></Field>
          <div className="color-fields">
            <Field label="Ink colour"><input type="color" value={data.ink} onChange={(event) => update("ink", event.target.value)} /></Field>
            <Field label="Paper colour"><input type="color" value={data.paper} onChange={(event) => update("paper", event.target.value)} /></Field>
          </div>
          {(["logo", "signature", "background"] as const).map((field) => <div key={field} className="file-field">
            <Field label={`Upload ${field}`}><Input type="file" accept={imageTypes.join(",")} onChange={(event) => void uploadImage(event, field)} /></Field>
            {data[field] && <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${field}`}
              onClick={() => { uploadVersions.current[field]++; update(field, undefined); }}><X /></Button>}
          </div>)}
          <div className="file-field">
            <Field label="Upload a custom font"><Input type="file" accept=".woff,.woff2,.ttf,.otf" onChange={(event) => void uploadFont(event)} /></Field>
            {data.font && <Button type="button" variant="ghost" size="icon" aria-label="Remove custom font" onClick={() => {
              uploadVersions.current.font++;
              if (fontFace.current) document.fonts.delete(fontFace.current);
              fontFace.current = null;
              update("font", "");
            }}><X /></Button>}
          </div>
          <p className="field-note"><ImagePlus size={15} /> Image and font uploads stay in this tab.</p>
        </Section>}
        {tab === "recipients" && <Section icon={<Users size={17} />} title="Bulk recipients">
          <p className="field-note">Import up to {MAX_RECIPIENTS} recipients. Include a <code>name</code> column and optional <code>achievement</code> and <code>date</code> columns.</p>
          <Field label="Import CSV"><Input type="file" accept=".csv,text/csv" onChange={(event) => void importCsv(event)} /></Field>
          <div className="sample-actions">
            <Button type="button" variant="outline" onClick={() => {
              uploadVersions.current.csv++;
              setRecipients(sampleRecipients); setPreviewIndex(0); setDemo(true); setVerification(false); setKey(""); setError(""); setProgress("");
              setData((previous) => ({
                ...previous,
                institution: previous.institution || sample.institution, date: previous.date || sample.date,
                achievement: previous.achievement || sample.achievement,
              }));
            }}><FileSpreadsheet /> Sample batch</Button>
            <a href="/examples/recipients.csv" download>Example CSV <ArrowUpRight size={14} /></a>
          </div>
          {recipients.length > 0 && <>
            <Field label="Preview recipient"><select value={previewIndex} onChange={(event) => setPreviewIndex(Number(event.target.value))}>
              {recipients.map((person, index) => <option value={index} key={index}>{index + 1}. {person.name}</option>)}
            </select></Field>
            <Button type="button" variant="ghost" onClick={() => {
              uploadVersions.current.csv++; setRecipients([]); setPreviewIndex(0); setProgress("");
            }}><X /> Clear recipients</Button>
          </>}
        </Section>}
      </fieldset>
      <div className="preview-column">
        <section className="preview-panel" aria-labelledby="preview-heading">
          <div className="preview-bar"><h2 id="preview-heading"><span /> Live preview</h2><p>{demo ? "Demo" : templates[data.template].name} <b>·</b> A4 landscape</p></div>
          <div className="preview-mat">
            <canvas ref={canvas} width="1200" height="850" role="img"
              aria-label={`${data.title || "Certificate"} for ${previewName || "Recipient Name"} from ${data.institution || "Institution Name"}`} />
          </div>
          <div className="preview-foot"><Type size={15} /> Print at A4 landscape <span>{count} {count === 1 ? "recipient" : "recipients"}</span></div>
        </section>
        <fieldset className="export-panel" disabled={busy}>
          <legend className="sr-only">Export options</legend>
          <label className="verify-option"><input type="checkbox" checked={verification} onChange={(event) => setVerification(event.target.checked)} />
            <ScanLine size={17} /> Enable QR verification
          </label>
          {verification && <div className="issuer">
            <Field label="Issuer key"><Input type="password" value={key} onChange={(event) => setKey(event.target.value)} autoComplete="off" spellCheck={false} /></Field>
            <p>Requires a configured server and issuer key. Verification shares the certificate ID.</p>
          </div>}
          <div className="export-actions"><Field label="File format"><select value={format} onChange={(event) => setFormat(event.target.value as ExportFormat)}>
            <option value="pdf">PDF · Print-ready</option><option value="png">PNG · 3600 × 2550</option>
          </select></Field>
            <Button type="submit" disabled={pendingUploads > 0}><ArrowDownToLine /> Download {count > 1 ? "ZIP" : format.toUpperCase()}</Button>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <p className="progress-message" role="status">{pendingUploads > 0 ? "Reading uploads…" : progress && <>{!busy && <Check size={16} />}{progress}</>}</p>
        </fieldset>
      </div>
    </form>
  </main>;
}
