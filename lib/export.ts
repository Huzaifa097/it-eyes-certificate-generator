import type { Certificate, Recipient } from "./certificates";
import { drawCertificate, loadCertificateFonts } from "./render";
import { messages, type Locale } from "./locales";

const MAX_EXPORT_BYTES = 96 * 1024 * 1024;

export type ExportFormat = "pdf" | "png";

export function createRecord() {
  const random = crypto.getRandomValues(new Uint8Array(32));
  return {
    id: `ITE-${crypto.randomUUID().toUpperCase()}`,
    token: Array.from(random, (value) => value.toString(16).padStart(2, "0")).join(""),
  };
}

type IssuedRecord = ReturnType<typeof createRecord>;

function png(canvas: HTMLCanvasElement, errorMessage: string): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error(errorMessage));
  }, "image/png"));
}

export async function createDownloads(
  data: Certificate,
  recipients: Recipient[],
  records: IssuedRecord[],
  format: ExportFormat,
  origin: string | null,
  onProgress: (done: number) => void,
  locale: Locale,
) {
  const errors = messages[locale].studio.errors;
  const [{ zip }, qr, pdf] = await Promise.all([
    import("fflate"), origin ? import("qrcode") : null, format === "pdf" ? import("jspdf") : null,
    loadCertificateFonts(),
  ]);
  const files: { name: string; blob: Blob }[] = [];
  const canvas = document.createElement("canvas");
  let outputSize = 0;
  try {
    for (const [index, recipient] of recipients.entries()) {
      const record = records[index];
      const code = qr && origin ? await qr.toCanvas(`${origin}/verify#${record.token}`, {
        errorCorrectionLevel: "M", margin: 4, width: 232,
      }) : undefined;
      drawCertificate(canvas, {
        ...data,
        recipient: recipient.name,
        achievement: recipient.achievement || data.achievement,
        date: recipient.date || data.date,
      }, { locale, scale: 3, id: record.id, qr: code });

      let blob: Blob;
      if (pdf) {
        const doc = new pdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
        const bytes = new Uint8Array(await (await png(canvas, errors.png)).arrayBuffer());
        doc.addImage(bytes, "PNG", 0, 0, 297, 210, undefined, "FAST");
        blob = doc.output("blob");
      } else {
        blob = await png(canvas, errors.png);
      }
      outputSize += blob.size;
      if (outputSize > MAX_EXPORT_BYTES) {
        throw new Error(errors.size);
      }
      const name = recipient.name.normalize("NFKD").replace(/[^\p{Letter}\p{Mark}\p{Number}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 65);
      files.push({ name: `${name || "certificate"}-${record.id}.${format}`, blob });
      onProgress(index + 1);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
  if (files.length === 1) return files[0];
  const archive: Record<string, Uint8Array> = {};
  for (const file of files) archive[file.name] = new Uint8Array(await file.blob.arrayBuffer());
  const bytes = await new Promise<Uint8Array>((resolve, reject) => zip(archive, { level: 0 }, (error, result) => {
    if (error) reject(error);
    else resolve(result);
  }));
  return { name: "it-eyes-certificates.zip", blob: new Blob([new Uint8Array(bytes)], { type: "application/zip" }) };
}
