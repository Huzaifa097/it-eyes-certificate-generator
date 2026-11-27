import assert from "node:assert/strict";
import test from "node:test";
import { sampleCertificate } from "../lib/certificates.ts";
import { messages } from "../lib/locales.ts";
import { drawCertificate, HEIGHT, WIDTH } from "../lib/render.ts";

function canvasRecorder() {
  const text: { value: string; x: number; direction: string }[] = [];
  const rectangles: number[][] = [];
  const translations: number[][] = [];
  const images: number[][] = [];
  const context = {
    direction: "ltr",
    scale() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    stroke() {},
    fill() {},
    fillRect() {},
    save() {},
    restore() {},
    strokeRect(...bounds: number[]) { rectangles.push(bounds); },
    translate(...coordinates: number[]) { translations.push(coordinates); },
    drawImage(_image: unknown, ...coordinates: number[]) { images.push(coordinates); },
    measureText(value: string) { return { width: value.length * 10 }; },
    fillText(value: string, x: number) { text.push({ value, x, direction: this.direction }); },
  };
  const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  return { canvas, text, rectangles, translations, images };
}

test("Scholar and Horizon engrave different decorations on the export canvas", () => {
  const scholar = canvasRecorder();
  drawCertificate(scholar.canvas, sampleCertificate("en", "scholar"));
  assert.deepEqual(scholar.rectangles, [[25, 25, 1150, 800], [47, 47, 1106, 756]]);
  assert.deepEqual(scholar.translations, []);

  const horizon = canvasRecorder();
  drawCertificate(horizon.canvas, sampleCertificate("en", "horizon"));
  assert.deepEqual(horizon.rectangles, [[27, 27, 1146, 796]]);
  assert.deepEqual(horizon.translations, [[WIDTH, 0], [0, HEIGHT]]);
});

test("Urdu exports mirror signatory and QR placement while keeping certificate IDs LTR", () => {
  const { canvas, text, images, translations } = canvasRecorder();
  const data = sampleCertificate("ur", "horizon");
  const id = "ITE-00000000-0000-0000-0000-000000000000";
  drawCertificate(canvas, data, { locale: "ur", scale: 3, id, qr: canvas });
  assert.equal(canvas.width, 3600);
  assert.equal(canvas.height, 2550);
  assert.deepEqual(text.find(({ value }) => value === data.signatory), { value: data.signatory, x: 770, direction: "rtl" });
  assert.ok(text.some(({ value, direction }) => value === messages.ur.certificate.presented && direction === "rtl"));
  assert.deepEqual(text.at(-1), { value: id, x: 600, direction: "ltr" });
  assert.deepEqual(images, [[67, 659, 116, 116]]);
  assert.deepEqual(translations, [[0, 0], [WIDTH, HEIGHT]]);
});
