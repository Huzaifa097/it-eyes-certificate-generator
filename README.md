# IT Eyes Certificate Generator

A free, self-hosted certificate studio for schools, colleges, academies and training teams. Design a professional certificate, personalise it for a single recipient or a whole cohort, and optionally register it for QR verification.

## Features

- Five templates (Distinction, Modern, Laureate, Scholar and Horizon) with live preview, custom ink and paper colours, image backgrounds, institution logos, signatures, and custom fonts.
- Local CSV import for up to 200 recipients. Each recipient can override the achievement text and award date.
- A4 landscape PDF and 3600 × 2550 PNG. Bulk exports include one file per recipient in a ZIP.
- Random certificate IDs, optional QR verification, and a persistent SQLite registry.
- English and Urdu UI, right-to-left layouts and certificate exports, automatic or manual light and dark themes, keyboard controls, and reduced-motion support.
- Fictional sample certificate, a sample batch, and an [example CSV](public/examples/recipients.csv).

## Screenshots

| Landing page | Certificate studio |
| --- | --- |
| ![Landing page and template library](docs/screenshots/landing.png) | ![Editor with a sample certificate in the preview](docs/screenshots/studio.png) |

See the studio in [dark mode](docs/screenshots/studio-dark.png) and on [mobile](docs/screenshots/studio-mobile.png).

## Run locally

Requires Node.js 24.14 or newer in the Node 24 line and npm. Use a current browser with Canvas and Web Crypto support.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Choose **English** or **اردو** from the header and start with **Try the demo** to work with fictional data. The language sets the interface and printed labels. Your own text and uploads remain in the draft when you switch languages. Select **Load sample** for an example in the current language. You can design and download certificates without configuring a database or issuer key.

### Issue a batch

1. Open the studio and enter the institution, title and shared certificate details.
2. Use **Design** to pick a template, adjust colours or upload assets. Images support PNG, JPEG and WebP up to 5 MB and 5000 pixels per side. Fonts support WOFF, WOFF2, TTF and OTF up to 5 MB.
3. Under **Recipients**, import a UTF-8 CSV or choose **Sample batch**. Supply a `name` header. Optionally include `achievement` and `date` and use ISO dates. Blank overrides inherit the shared values. The CSV limit is 250 KB.
4. Preview individual recipients. Select PDF or PNG and download. Enable verification before downloading if the server has been configured for issuance.

```csv
name,achievement,date
Jordan Lee,for completing Digital Skills Foundations.,2026-06-12
Avery Chen,"for completing research, practice, and assessment.",2026-06-13
```

The browser keeps the editable draft, uploads and imported rows in tab memory. Download the output before closing or reloading the tab. Large batches and detailed artwork may require more browser memory. Split batches above the 96 MiB export limit. PDF output embeds a high-resolution image of the finished certificate.

### Enable QR verification locally

```sh
cp .env.example .env.local
openssl rand -hex 32
```

Set the generated value as `ISSUER_KEY` in `.env.local`, restart the server, and open the studio at the exact origin configured in `CERTIFICATE_PUBLIC_ORIGIN`. Enable **QR verification** and enter the issuer key. The downloaded QR links to the verification page. The loopback URL is reachable on the same computer. Use your real HTTPS origin for links recipients need to scan on another device.

Student names, award details, and uploaded assets stay in the browser. The registry stores a certificate ID and a one-way hash of the QR token. Anyone with the link can confirm the registered ID and compare it to the printed ID. Organisations must check the certificate content with the issuer when identity or award details matter. For issuance, recipient checks, and troubleshooting, see the [verification guide](docs/VERIFICATION.md).

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:smoke
```

Smoke tests boot the production server with a temporary SQLite database and confirm verification after a restart.

See [deployment and operations](docs/DEPLOYMENT.md), [contribution guidelines](CONTRIBUTING.md), and the [security policy](SECURITY.md). The source is available under the [MIT License](LICENSE).
