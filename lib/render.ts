import type { Certificate } from "./certificates.ts";
import { isDate, templates } from "./certificates.ts";
import { calendarDate, localeDirection, messages, type Locale } from "./locales.ts";

const urduFont = '"Noto Sans Arabic"';

export async function loadCertificateFonts() {
  await Promise.all([
    document.fonts.load(`400 24px ${urduFont}`, "سرٹیفکیٹ"),
    document.fonts.load(`700 24px ${urduFont}`, "سرٹیفکیٹ"),
  ]);
}

export const WIDTH = 1200;
export const HEIGHT = 850;

function line(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.stroke();
}

function fitText(ctx: CanvasRenderingContext2D, value: string, y: number, size: number, family: string, max: number, weight = 400, x = WIDTH / 2) {
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 15 && ctx.measureText(value).width > max) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.fillText(value, x, y, max);
}

function paragraph(ctx: CanvasRenderingContext2D, value: string, family: string, max: number) {
  ctx.font = `23px ${family}`;
  const lines: string[] = [];
  let current = "";
  for (const word of value.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > max) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (lines.length > 2) {
    fitText(ctx, value, 525, 22, family, max);
    return;
  }
  lines.forEach((line, index) => ctx.fillText(line, WIDTH / 2, 525 + index * 29, max));
}

function contain(ctx: CanvasRenderingContext2D, image: CanvasImageSource, width: number, height: number, x: number, y: number, maxWidth: number, maxHeight: number) {
  const scale = Math.min(maxWidth / width, maxHeight / height);
  ctx.drawImage(image, x - width * scale / 2, y - height * scale / 2, width * scale, height * scale);
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size, y);
  ctx.closePath();
  ctx.stroke();
}

function decoration(ctx: CanvasRenderingContext2D, data: Certificate, rtl: boolean) {
  ctx.strokeStyle = data.ink;
  ctx.fillStyle = data.ink;
  if (data.template === "scholar") {
    ctx.lineWidth = 4;
    ctx.strokeRect(25, 25, WIDTH - 50, HEIGHT - 50);
    ctx.lineWidth = 1;
    ctx.strokeRect(47, 47, WIDTH - 94, HEIGHT - 94);
    for (const [x, y] of [[47, 47], [WIDTH - 47, 47], [47, HEIGHT - 47], [WIDTH - 47, HEIGHT - 47]]) {
      ctx.fillRect(x - 5, y - 5, 10, 10);
      diamond(ctx, x, y, 15);
    }
    line(ctx, 160, 120, 350);
    line(ctx, 690, 120, 350);
    return;
  }

  if (data.template === "horizon") {
    const corners = rtl ? [[0, 0, 1, 1], [WIDTH, HEIGHT, -1, -1]] : [[WIDTH, 0, -1, 1], [0, HEIGHT, 1, -1]];
    for (const [x, y, dx, dy] of corners) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dx, dy);
      for (const [size, alpha] of [[190, .42], [145, .62], [100, .9]]) {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(size, 0);
        ctx.lineTo(0, size);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.lineWidth = 2;
    ctx.strokeRect(27, 27, WIDTH - 54, HEIGHT - 54);
    return;
  }

  if (data.template === "modern") {
    ctx.globalAlpha = 0.12;
    ctx.fillRect(0, 0, WIDTH, 170);
    ctx.globalAlpha = 1;
    ctx.fillRect(0, 0, WIDTH, 13);
    ctx.fillRect(0, HEIGHT - 13, WIDTH, 13);
    ctx.lineWidth = 1;
    ctx.strokeRect(29, 28, WIDTH - 58, HEIGHT - 56);
    return;
  }

  ctx.lineWidth = data.template === "laureate" ? 5 : 2;
  ctx.strokeRect(26, 26, WIDTH - 52, HEIGHT - 52);
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
  ctx.globalAlpha = 0.17;
  for (const [x, y] of [[39, 39], [WIDTH - 39, 39], [39, HEIGHT - 39], [WIDTH - 39, HEIGHT - 39]]) {
    for (let size = 18; size <= 132; size += 8) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(40, 40, WIDTH - 80, HEIGHT - 80);
      ctx.clip();
      if (data.template === "laureate") {
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        diamond(ctx, x, y, size);
      }
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawCertificate(
  canvas: HTMLCanvasElement,
  data: Certificate,
  options: { locale?: Locale; scale?: number; id?: string; qr?: HTMLCanvasElement } = {},
) {
  const scale = options.scale ?? 1;
  const locale = options.locale ?? "en";
  const labels = messages[locale].certificate;
  const rtl = localeDirection(locale) === "rtl";
  canvas.width = WIDTH * scale;
  canvas.height = HEIGHT * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  ctx.scale(scale, scale);
  ctx.fillStyle = data.paper;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (data.background) {
    const image = data.background;
    const cover = Math.max(WIDTH / image.width, HEIGHT / image.height);
    ctx.globalAlpha = 0.33;
    ctx.drawImage(image, (WIDTH - image.width * cover) / 2, (HEIGHT - image.height * cover) / 2,
      image.width * cover, image.height * cover);
    ctx.globalAlpha = 1;
  }
  decoration(ctx, data, rtl);

  const ui = rtl ? `${urduFont}, Arial, sans-serif` : `Arial, ${urduFont}, sans-serif`;
  const standardFont = !rtl && templates[data.template].serif ? `Georgia, ${urduFont}, serif` : ui;
  const font = data.font ? `"${data.font}", ${standardFont}` : standardFont;
  ctx.direction = localeDirection(locale);
  ctx.textAlign = "center";
  if (data.logo) {
    contain(ctx, data.logo, data.logo.width, data.logo.height, 600, 123, 180, 85);
  } else {
    ctx.lineWidth = 2;
    diamond(ctx, 600, 120, 26);
    diamond(ctx, 600, 120, 20);
    fitText(ctx, "✦", 127, 22, ui, 30, 700);
  }

  const ink = data.ink;
  ctx.fillStyle = ink;
  fitText(ctx, (data.institution || labels.institution).toUpperCase(), 188, rtl ? 21 : 17, ui, 760, 700);
  fitText(ctx, data.title || labels.title, 284, 65, font, 1020, 700);
  fitText(ctx, rtl ? labels.presented : "P R O U D L Y   P R E S E N T E D   T O", 343, rtl ? 20 : 13, ui, 850, 700);
  fitText(ctx, data.recipient || labels.recipient, 443, 71, font, 990);
  ctx.lineWidth = 1;
  line(ctx, 460, 470, 280);
  paragraph(ctx, data.achievement || labels.achievement, font, 765);

  const formattedDate = isDate(data.date) ? calendarDate(data.date, locale) : labels.date;
  const signatoryX = rtl ? 770 : 430;
  const dateX = rtl ? 430 : 770;
  if (data.signature) {
    contain(ctx, data.signature, data.signature.width, data.signature.height, signatoryX, 648, 180, 58);
  } else {
    fitText(ctx, data.signatory || labels.signatory, 662, 28, font, 240, 400, signatoryX);
  }
  fitText(ctx, formattedDate, 662, 24, font, 250, 400, dateX);
  line(ctx, 307, 680, 246);
  line(ctx, 647, 680, 246);
  fitText(ctx, data.role || labels.role, 706, rtl ? 18 : 15, ui, 245, 700, signatoryX);
  fitText(ctx, labels.awarded, 706, rtl ? 18 : 15, ui, 245, 700, dateX);
  if (options.qr) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(options.qr, rtl ? 67 : 1017, 659, 116, 116);
    ctx.imageSmoothingEnabled = true;
  }
  if (options.id) ctx.direction = "ltr";
  fitText(ctx, options.id || labels.preview.toUpperCase(), 793, rtl && !options.id ? 17 : 12, ui, 760, 700);
}
