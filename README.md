# Mahakavi Bharathiyar Union – Membership & Financial Management (UI)

A bilingual (Tamil / English) web application for the Mahakavi Bharathiyar Construction & Unorganised Workers Welfare Union (Reg. No. 145/SVG/2014). It covers member registration, Welfare Board tracking, annual subscriptions, two-copy receipts, ID cards, donations, income/expense and reports.

> **Status: client-approved UI prototype.** It has no backend or database. All data is sample data held in the browser's memory: changes are lost when the page is reloaded. The only exception is the registration **draft**, which is kept in the browser's `localStorage`. The login screen accepts any username and password. See [docs/UI-AUDIT-REPORT.md](docs/UI-AUDIT-REPORT.md) for what is verified and what the backend phase must add.

## Tech stack

- React 19 + TypeScript, built with Vite 8
- Tailwind CSS 4 (via `@tailwindcss/vite`), lucide-react icons
- No router: one single-page app, so the server only needs to serve `index.html` and the files next to it
- Tests: Node's built-in test runner via `tsx`

## Requirements

- Node.js **20.19+ or 22.12+** (verified with Node 22.18 and npm 10.9)
- npm (bundled with Node)

No environment variables, API keys or credentials are needed (see `.env.example`).

## Setup

```bash
npm ci          # clean install from package-lock.json (no extra flags needed)
npm run dev     # development server on http://localhost:3000
```

Tip: `http://localhost:3000/?autostart=1` skips the demo login screen.

## Checks

```bash
npm run lint    # TypeScript type check (tsc --noEmit)
npm test        # unit tests for calculations (IDs, dates, amounts in words, addresses)
```

## Build

```bash
npm run build   # writes the production site to dist/
npm run preview # serves dist/ on http://localhost:4173 to check it
```

`dist/` contains `index.html`, `assets/` (JS, CSS, logo), `favicon.png` and `apple-touch-icon.png`.

## Deployment

The build is a static site. Upload the **contents** of `dist/` to any static web host (Apache, Nginx, IIS, Netlify, S3 + CloudFront, cPanel `public_html`, etc.).

1. **Serve from the web root.** Asset URLs are absolute (`/assets/...`). To host under a sub-path such as `https://example.org/union/`, set `base: '/union/'` in `vite.config.ts`, rebuild, and change `UNION_LOGO_PATH` in `src/data/mockData.ts` to match.
2. **Do not open `index.html` from disk** (`file://`). It must be served over HTTP(S).
3. **HTTPS** is recommended. Printing and Save as PDF work in all current Chromium, Edge and Firefox browsers.
4. **Caching:** files in `assets/` have content hashes in their names and can be cached long-term. `index.html` should be served with `Cache-Control: no-cache`.
5. No SPA rewrite rules are needed (there are no client-side routes).

Example Nginx block:

```nginx
server {
  listen 80;
  server_name union.example.org;
  root /var/www/union/dist;
  location = /index.html { add_header Cache-Control "no-cache"; }
  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
}
```

## Printing, PDF and Excel

- **Receipts** print Office Copy and Member Copy on one A4 sheet with a dashed cut line. **Download PDF** opens the browser print dialog: choose *Save as PDF*.
- **Annual Subscription Report** prints all 18 columns on landscape A4. **Export Excel** downloads a UTF-8 CSV that opens directly in Microsoft Excel, Tamil text included.
- **Membership ID card**: the front and back are the same size (CR80 ratio, 85.6 × 54 mm).

## Project layout

```text
src/
  App.tsx                    app shell, state and all workflow handlers
  components/layout/         Header, Sidebar, Footer
  components/common/         ReceiptModal (two-copy receipt), ConfirmModal, charts, ...
  components/pages/          one file per module (NewMemberPage, WelfareBoardPage, ...)
  data/mockData.ts           sample data + union settings (logo path, address, fees)
  i18n/translations.ts       English / Tamil labels
  utils/calculations.ts      IDs, validity / renewal dates, amount in words, totals
  utils/calculations.test.ts unit tests
public/assets/aistudio/      union logo (image_a928a038.png)
docs/                        UI audit report, design reference
```

## Backend phase (not started)

To be built once a backend and database are approved:

- Replace the state in `App.tsx` with API calls.
- Real authentication: today the login accepts anything and pre-fills a demo password.
- Server-side permission checks, and storage for uploaded documents and photos.
- A database-backed sequence for `MPLU` IDs and receipt numbers.

The calculation rules to keep are in `src/utils/calculations.ts`, and the tests describe them.
