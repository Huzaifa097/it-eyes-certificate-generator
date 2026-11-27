"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowDownToLine, ArrowUpRight, Check, FileSpreadsheet, ImagePlus, Layers3, Palette, PenLine, ScanLine, Sparkles, Type, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blankCertificate, isDate, isTemplate, MAX_RECIPIENTS, sampleBatch, sampleCertificate, templates, type Certificate, type Recipient, type Template } from "@/lib/certificates";
import { parseRecipients } from "@/lib/csv";
import { createDownloads, createRecord, type ExportFormat } from "@/lib/export";
import { drawCertificate, loadCertificateFonts } from "@/lib/render";
import { interpolate, messages, type Locale } from "@/lib/locales";

type ImageField = "logo" | "signature" | "background";
const imageTypes = ["image/png", "image/jpeg", "image/webp"];
const fields = [
  ["institution", 120],
  ["title", 120],
  ["recipient", 120],
  ["signatory", 100],
  ["role", 100],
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

export function Studio({ locale, initialTemplate, initialDemo }: { locale: Locale; initialTemplate: Template; initialDemo: boolean }) {
  const { studio: text, certificate: labels } = messages[locale];
  const sample = sampleCertificate(locale, initialTemplate);
  const [data, setData] = useState(() => initialDemo ? sample : blankCertificate(locale, initialTemplate));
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
    let cancelled = false;
    function draw() {
      if (cancelled || !canvas.current) return;
      drawCertificate(canvas.current, {
        ...data, recipient: previewName, achievement: selected?.achievement || data.achievement, date: selected?.date || data.date,
      }, { locale });
    }
    // Canvas does not wait for a web font on its own.
    void loadCertificateFonts().then(draw, draw);
    return () => { cancelled = true; };
  }, [data, locale, previewName, selected]);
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
      setError(text.errors.imageType);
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
      if (version === uploadVersions.current[field]) setError(text.errors.imageSize);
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
      setError(text.errors.fontType);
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
      if (version === uploadVersions.current.font) setError(text.errors.fontLoad);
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
      if (file.size > 250_000) throw new Error(text.errors.csvSize);
      const imported = parseRecipients(await file.text(), locale);
      if (version !== uploadVersions.current.csv) return;
      setRecipients(imported);
      setPreviewIndex(0);
      setDemo(false);
      setProgress("");
    } catch (problem) {
      if (version === uploadVersions.current.csv) setError(problem instanceof Error ? problem.message : text.errors.csvRead);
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
      setError(text.errors.required);
      return;
    }
    if (verification && !/^[0-9a-f]{64}$/.test(key.trim())) {
      setError(text.errors.key);
      return;
    }

    setBusy(true);
    setProgress(text.preparing);
    const prior = attempt.current;
    const records = verification && prior?.data === data && prior.recipients === recipients
      ? prior.records : batch.map(createRecord);
    if (verification) attempt.current = { data, recipients, records };
    try {
      const file = await createDownloads(data, batch, records, format, verification ? location.origin : null,
        (done) => setProgress(interpolate(text.rendering, { done, total: batch.length })), locale);
      if (verification) {
        setProgress(text.registering);
        const response = await fetch("/api/certificates", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key.trim()}` },
          body: JSON.stringify(records),
        });
        if (!response.ok) {
          const reasons: Record<number, string> = { 403: text.errors.denied, 409: text.errors.conflict, 503: text.errors.unavailable };
          if (response.status === 409) attempt.current = null;
          throw new Error(reasons[response.status] ?? text.errors.register);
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
      setProgress(interpolate(text.ready, { count: batch.length }));
    } catch (problem) {
      setError(problem instanceof Error && Object.values(text.errors).includes(problem.message) ? problem.message : text.errors.export);
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  return <main className="studio-shell">
    <div className="studio-heading">
      <div><p className="eyebrow"><Layers3 size={15} /> {text.studio}</p><h1>{text.heading}</h1><p>{text.description}</p></div>
      <Button type="button" variant="outline" onClick={loadSample} disabled={busy}><Sparkles /> {text.loadSample}</Button>
    </div>
    <form className="studio-grid" onSubmit={download}>
      <fieldset className="studio-controls" disabled={busy}>
        <legend className="sr-only">{text.settings}</legend>
        <div className="studio-tabs" role="group" aria-label={text.sections}>
          {([{ id: "content", icon: PenLine }, { id: "design", icon: Palette },
            { id: "recipients", icon: Users }] as const).map(({ id, icon: Icon }) =>
            <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}><Icon size={15} />{text[id]}</button>)}
        </div>
        {tab === "content" && <Section icon={<PenLine size={17} />} title={text.details}>
          {fields.slice(0, 3).map(([field, limit]) => <Field key={field} label={text[field]}>
            <Input dir="auto" value={data[field]} placeholder={sample[field]} maxLength={limit}
              disabled={field === "recipient" && !!recipients.length} onChange={(event) => update(field, event.target.value)} />
          </Field>)}
          <Field label={text.achievement}><textarea dir="auto" value={data.achievement} maxLength={220} placeholder={text.achievementHint}
            onChange={(event) => update("achievement", event.target.value)} /></Field>
          <Field label={text.date}><Input type="date" value={data.date} onChange={(event) => update("date", event.target.value)} /></Field>
          {fields.slice(3).map(([field, limit]) => <Field key={field} label={text[field]}>
            <Input dir="auto" value={data[field]} placeholder={sample[field]} maxLength={limit} onChange={(event) => update(field, event.target.value)} />
          </Field>)}
        </Section>}
        {tab === "design" && <Section icon={<Palette size={17} />} title={text.designSettings}>
          <Field label={text.template}><select value={data.template} onChange={(event) => {
            const chosen = event.target.value;
            if (isTemplate(chosen)) setData((previous) => withTemplate(previous, chosen));
          }}>
            {Object.entries(templates).map(([id, template]) => <option key={id} value={id}>{template.name[locale]}</option>)}
          </select></Field>
          <div className="color-fields">
            <Field label={text.ink}><input type="color" value={data.ink} onChange={(event) => update("ink", event.target.value)} /></Field>
            <Field label={text.paper}><input type="color" value={data.paper} onChange={(event) => update("paper", event.target.value)} /></Field>
          </div>
          {(["logo", "signature", "background"] as const).map((field) => <div key={field} className="file-field">
            <Field label={text.upload[field]}><Input type="file" accept={imageTypes.join(",")} onChange={(event) => void uploadImage(event, field)} /></Field>
            {data[field] && <Button type="button" variant="ghost" size="icon" aria-label={text.remove[field]}
              onClick={() => { uploadVersions.current[field]++; update(field, undefined); }}><X /></Button>}
          </div>)}
          <div className="file-field">
            <Field label={text.font}><Input type="file" accept=".woff,.woff2,.ttf,.otf" onChange={(event) => void uploadFont(event)} /></Field>
            {data.font && <Button type="button" variant="ghost" size="icon" aria-label={text.removeFont} onClick={() => {
              uploadVersions.current.font++;
              if (fontFace.current) document.fonts.delete(fontFace.current);
              fontFace.current = null;
              update("font", "");
            }}><X /></Button>}
          </div>
          <p className="field-note"><ImagePlus size={15} /> {text.localAssets}</p>
        </Section>}
        {tab === "recipients" && <Section icon={<Users size={17} />} title={text.bulk}>
          <p className="field-note">{interpolate(text.csvHint, { max: MAX_RECIPIENTS, name: "name", achievement: "achievement", date: "date" })}</p>
          <Field label={text.csv}><Input type="file" accept=".csv,text/csv" onChange={(event) => void importCsv(event)} /></Field>
          <div className="sample-actions">
            <Button type="button" variant="outline" onClick={() => {
              uploadVersions.current.csv++;
              setRecipients(sampleBatch(locale)); setPreviewIndex(0); setDemo(true); setVerification(false); setKey(""); setError(""); setProgress("");
              setData((previous) => ({
                ...previous,
                institution: previous.institution || sample.institution, date: previous.date || sample.date,
                achievement: previous.achievement || sample.achievement,
              }));
            }}><FileSpreadsheet /> {text.sampleBatch}</Button>
            <a href="/examples/recipients.csv" download>{text.example} <ArrowUpRight className="inline-direction" size={14} /></a>
          </div>
          {recipients.length > 0 && <>
            <Field label={text.previewRecipient}><select value={previewIndex} onChange={(event) => setPreviewIndex(Number(event.target.value))}>
              {recipients.map((person, index) => <option value={index} key={index}>{index + 1}. {person.name}</option>)}
            </select></Field>
            <Button type="button" variant="ghost" onClick={() => {
              uploadVersions.current.csv++; setRecipients([]); setPreviewIndex(0); setProgress("");
            }}><X /> {text.clear}</Button>
          </>}
        </Section>}
      </fieldset>
      <div className="preview-column">
        <section className="preview-panel" aria-labelledby="preview-heading">
          <div className="preview-bar"><h2 id="preview-heading"><span /> {text.preview}</h2><p>{demo ? text.demo : templates[data.template].name[locale]} <b>·</b> {text.a4}</p></div>
          <div className="preview-mat">
            <canvas ref={canvas} width="1200" height="850" role="img"
              aria-label={interpolate(text.ariaPreview, {
                title: data.title || labels.title, recipient: previewName || labels.recipient,
                institution: data.institution || labels.institution,
              })} />
          </div>
          <div className="preview-foot"><Type size={15} /> {text.print} <span>{interpolate(text.count, { count })}</span></div>
        </section>
        <fieldset className="export-panel" disabled={busy}>
          <legend className="sr-only">{text.export}</legend>
          <label className="verify-option"><input type="checkbox" checked={verification} onChange={(event) => setVerification(event.target.checked)} />
            <ScanLine size={17} /> {text.enableQr}
          </label>
          {verification && <div className="issuer">
            <Field label={text.key}><Input dir="ltr" type="password" value={key} onChange={(event) => setKey(event.target.value)} autoComplete="off" spellCheck={false} /></Field>
            <p>{text.keyHint}</p>
          </div>}
          <div className="export-actions"><Field label={text.format}><select value={format} onChange={(event) => setFormat(event.target.value as ExportFormat)}>
            <option value="pdf">{text.pdf}</option><option value="png">{text.png}</option>
          </select></Field>
            <Button type="submit" disabled={pendingUploads > 0}><ArrowDownToLine /> {interpolate(text.download, { format: count > 1 ? "ZIP" : format.toUpperCase() })}</Button>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <p className="progress-message" role="status">{pendingUploads > 0 ? text.reading : progress && <>{!busy && <Check size={16} />}{progress}</>}</p>
        </fieldset>
      </div>
    </form>
  </main>;
}
