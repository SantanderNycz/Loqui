# Loqui 🎧

Loqui is an audiobook web app that turns the texts you upload (**TXT, EPUB,
PDF**) into speech, with an elegant reader: play/pause/stop, chapter
navigation, click-a-sentence-to-start, current-sentence highlighting,
adjustable speed and voice selection.

Dark, Loki-inspired identity (deep green + grass green + gold), dark/bright
theme toggle, and full UI translation in **pt-BR, en, es, fr**.

---

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** (custom design tokens, class-based theming)
- **next-intl** for i18n (`pt-BR`, `en`, `es`, `fr`)
- **Prisma** ORM — **SQLite** locally, swap to **Postgres** for production
- **Custom JWT auth** (jose + httpOnly cookie, bcrypt password hashing)
- **Web Speech API** for TTS, behind a swappable engine interface
- **EB Garamond** (display) + **Poppins** (body); interactive coverflow library
- Client-side parsing (`jszip` for EPUB, `pdfjs-dist` for PDF) — raw files
  never touch the server

---

## Getting started (local)

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
#   - DATABASE_URL defaults to local SQLite (file:./dev.db)
#   - set a strong AUTH_SECRET:  openssl rand -base64 32

# 3. Create the database
npm run db:push

# 4. Run the dev server
npm run dev
```

Open http://localhost:3000. Create an account, go to **Library**, and upload a
TXT/EPUB/PDF to start listening.

> `predev`/`prebuild` automatically copy the pdf.js worker into `public/`.

### Useful scripts

| Script             | Purpose                                     |
| ------------------ | ------------------------------------------- |
| `npm run dev`      | Start the dev server                        |
| `npm run build`    | Production build (runs `prisma generate`)   |
| `npm run start`    | Serve the production build                  |
| `npm run lint`     | ESLint                                      |
| `npm run db:push`  | Apply the Prisma schema to the database     |
| `npm run db:studio`| Open Prisma Studio                          |

---

## Environment variables

| Variable              | Required | Description                                                   |
| --------------------- | -------- | ------------------------------------------------------------- |
| `DATABASE_URL`        | ✅       | Prisma Postgres **direct** URL (migrations / CLI)            |
| `DATABASE_URL_POOLED` | ✅       | Prisma Postgres **pooled** URL (app runtime)                 |
| `AUTH_SECRET`         | ✅       | Secret used to sign session JWTs (≥ 16 chars)                |
| `NEXT_PUBLIC_SITE_URL`| ⬜       | Canonical site URL for metadata/sitemap/robots               |
| `STRIPE_*` (optional) | ⬜       | Only when you wire a real payment provider (see below)       |

`DATABASE_URL` and `DATABASE_URL_POOLED` are set automatically by the Prisma
Postgres integration. Never commit real secrets.

---

## Database: Prisma Postgres (Vercel Marketplace)

The app uses **Prisma Postgres** — persistent across serverless invocations
(unlike SQLite, whose file is ephemeral on Vercel). The Prisma schema reads the
**pooled** URL at runtime and the **direct** URL for migrations.

### Provision (one-time)

```bash
npm i -g vercel@latest          # if your CLI is old
vercel login
vercel link                     # link this folder to your Vercel project
vercel install prisma           # provisions Prisma Postgres + sets DATABASE_URL(_POOLED)
vercel env add AUTH_SECRET production   # paste: openssl rand -base64 32
vercel env add AUTH_SECRET preview
vercel env add AUTH_SECRET development
vercel env pull .env            # writes the DB URLs + AUTH_SECRET locally
```

### Create the tables & deploy

```bash
npx prisma db push              # creates tables on the Prisma Postgres database
vercel deploy --prod            # or push to your Git branch to trigger a deploy
```

Local `npm run dev` now connects to the same Prisma Postgres database.
Security headers (CSP, HSTS, etc.) are applied via `next.config.ts`.

---

## Plans & pricing

Configured in one place: [`src/lib/plans.ts`](src/lib/plans.ts).

- **Free**: up to `FREE_BOOK_LIMIT` (default **3**) books. The 4th save is
  blocked, both in the UI and **enforced server-side** in the books API.
- **Pro**: suggested **4,99 €/month** or **39,99 €/year** (edit `PRICING`).

The "Subscribe to Pro" button shows a "checkout not configured" notice until you
wire a payment provider. To add one (e.g. Stripe):

1. Add its keys to `.env` (placeholders are in `.env.example`).
2. Create a checkout route (`/api/checkout`) and a webhook
   (`/api/webhooks/...`) that sets `user.plan = "pro"` on success.
3. Point the Pro button at the checkout route (in
   [`src/components/plans-preview.tsx`](src/components/plans-preview.tsx)).

---

## Architecture notes

```
src/
  app/
    [locale]/            # Localized pages (landing, login, register,
                         #   library, reader/[id], pricing, not-found)
    api/                 # auth (register/login/logout) + books (CRUD/progress)
    robots.ts, sitemap.ts
  components/            # Header, Footer, reader, upload, library, theme, ui…
  i18n/                  # next-intl routing / request / navigation
  lib/
    auth.ts              # JWT session (jose) + httpOnly cookie
    prisma.ts            # Prisma client singleton
    plans.ts             # plan limits & pricing (single source of truth)
    validation.ts        # zod schemas for all API input
    parse/               # client-side TXT / EPUB / PDF parsers
    tts/                 # TTS engine interface + Web Speech implementation
    text.ts, types.ts    # shared helpers & types
  messages/              # pt-BR / en / es / fr translations
  middleware.ts          # next-intl locale middleware
prisma/schema.prisma
```

### Swappable TTS (neural voices later)

The reader only depends on the `TTSEngine` interface in
[`src/lib/tts/types.ts`](src/lib/tts/types.ts). Today `getTTSEngine()` returns a
`WebSpeechEngine` (free, on-device). To adopt neural voices, implement the same
interface against your provider (e.g. stream audio from an API route) and return
it from [`src/lib/tts/index.ts`](src/lib/tts/index.ts) — no UI changes needed.

### Fonts

Both self-hosted via `next/font` (no manual files needed):

- **EB Garamond** — display / headings / logo wordmark (`--font-garamond`)
- **Poppins** — body / UI (`--font-poppins`)

The brand mark is `src/assets/logo-transp.png` (the green-and-gold emblem),
rendered by the `Logo` component.

---

## Cross-cutting requirements

- **Security**: upload size/char limits, zod validation on every endpoint,
  sanitized parsed content, auth-protected routes & per-user data scoping,
  httpOnly session cookie, and security headers (CSP, HSTS, X-Frame-Options…).
- **SEO**: per-locale metadata + Open Graph, `sitemap.xml`, `robots.txt`,
  SSR, `hreflang` alternates.
- **Accessibility**: keyboard navigation, visible focus rings, labelled
  controls, skip link, `aria-live` status in the player, AA-contrast palettes
  in both themes.
- **Responsive**: works from 375px to desktop.
- **Motion**: discreet CSS micro-interactions that respect
  `prefers-reduced-motion`; the app is fully functional without JS animation.

---

Made with care. 🌿
