# ORVYN — studio website

Marketing website for ORVYN, an independent software studio. Built with Next.js (App Router), React and strict TypeScript.

> ORVYN is a working brand concept. Trademark, company registration and domain availability have **not** been verified.

## Contents

- Homepage: hero, positioning strip, interactive product concepts, expertise, approach, contact form
- Product concept pages: `/products/nexus`, `/products/fleetos`, `/products/insightiq`, `/products/aurel` (AUREL has a video and screenshots instead of an in-page preview)
- Legal placeholders: `/privacy`, `/impressum`
- SEO: metadata, Open Graph / Twitter cards, generated OG image, `sitemap.xml`, `robots.txt`, canonical URLs, favicon
- Contact API: `POST /api/contact` (Zod validation, rate limiting, spam traps, Resend delivery)

## Requirements

- Node.js 22.18 or newer (the unit tests run TypeScript directly with Node's built-in test runner)
- npm

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in values (optional for local work)
npm run dev                  # http://localhost:3000
```

Without email variables the site works fully, but the contact form shows a notice that it is not connected and its submit button is disabled. Nothing is silently dropped.

## Scripts

| Command             | What it does                                         |
| ------------------- | ---------------------------------------------------- |
| `npm run dev`       | Development server                                   |
| `npm run build`     | Production build                                     |
| `npm start`         | Serve the production build                           |
| `npm run typecheck` | Generate route types, then `tsc --noEmit`            |
| `npm run lint`      | ESLint (Next.js core-web-vitals + TypeScript rules)  |
| `npm test`          | Unit tests for contact validation and rate limiting  |
| `npm run check`     | All of the above, in order                           |

## Environment variables

| Variable               | Required          | Purpose                                                                                                   |
| ---------------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Public base URL without trailing slash, e.g. `https://www.orvyn.example`. Used for canonical URLs, sitemap, robots and OG tags. Defaults to `http://localhost:3000`. |
| `RESEND_API_KEY`       | For contact form  | Resend API key. Server-only; never sent to the browser.                                                  |
| `CONTACT_TO_EMAIL`     | For contact form  | Inbox that receives enquiries.                                                                            |
| `CONTACT_FROM_EMAIL`   | For contact form  | Sender on a domain verified in Resend, e.g. `ORVYN Website <website@your-domain.com>`.                    |

The contact form is enabled only when all three email variables are set. Pages are statically generated, so **redeploy after changing environment variables**.

## Project structure

```
src/
  app/                    routes (App Router)
    api/contact/route.ts  contact endpoint
    products/[slug]/      product concept pages (statically generated)
    privacy/, impressum/  legal placeholders
    layout.tsx            fonts, metadata, header/footer
    globals.css           design tokens, base styles, buttons, utilities
    sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg
  components/
    layout/               Header (client: mobile menu), Footer
    sections/             homepage sections (server components, except ProductShowcase and ContactForm)
    demos/                interactive product previews: shared DemoShell + widgets, one file per product
    legal/                legal page layout and placeholder field
    ui/                   Icon, Logo, SectionHeading
  content/
    site.ts               name, tagline, URL, navigation
    products.ts           all product concept copy (single source for homepage, pages, sitemap)
    legal.ts              company details for Impressum / Privacy (null = placeholder)
  lib/
    contact-schema.ts     Zod schema shared by form and API
    rate-limit.ts         in-memory sliding-window limiter
    email.ts              Resend delivery (plain text)
docs/
  PRODUCTS.md             product concept scope
  legacy-prototype/       the original static HTML prototype, kept for reference
```

## Architecture notes

- **Server Components by default.** Only the header (mobile menu), the product showcase/demos and the contact form ship JavaScript.
- **Styling:** design tokens as CSS custom properties in `globals.css` (colour, type scale, spacing, radius, shadows, motion), shared primitives (`.btn`, `.card`, `.eyebrow`, `.container`) and CSS Modules per component. No CSS framework.
- **Product demos** share one shell (`DemoShell`) and widget set; each product sets its own accent colour and views. They use a container query, so the same component adapts in the homepage showcase, on product pages and on phones. All demo data lives in the demo files and is labelled as sample data in the UI.
- **Fonts** (Manrope, DM Sans) are self-hosted via `next/font` at build time — no runtime requests to Google.
- **No database.** The site has no persistent data; enquiries go straight to email. Add PostgreSQL only if a CRM-like store is needed.
- **Security:** strict CSP and security headers in `next.config.ts`; contact endpoint checks origin, content type and body size, validates with Zod, rate-limits by IP (5 per 10 minutes), uses a honeypot and a minimum fill time, sends plain-text email only, and never returns provider errors or stack traces to visitors.
- **Rate limiting** is per server instance (in memory). That is adequate for a low-traffic contact form; for heavy abuse on multi-instance hosting, replace it with a shared store such as Upstash Redis.

## Showcase videos

- Web files live in `public/videos/`: `{slug}-showcase.mp4` (1080p, lightbox and product pages on wide screens), `{slug}-showcase-720.mp4` (homepage cards and small screens) and `{slug}-poster.webp`. All H.264, no audio. WebM (VP9) was tested and came out larger at equal quality, so it is not shipped.
- `src/components/video/ShowcaseVideo.tsx`: poster first with `preload="none"`. On wide screens with a mouse, muted inline autoplay starts when at least half of the video is visible and stops when less than a quarter is. It never autoplays on touch devices, with reduced motion or with Save-Data. Clicking the video opens a `<dialog>` lightbox with native controls.
- High-quality masters are in `media/masters/` (not served). The capture and compositing scripts, source screenshots and the AI studio plate are in `media/pipeline/`. Interface screenshots for the product pages are in `public/products/`.

## Deploying to production (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket.
2. In Vercel: **Add New → Project**, import the repository. Framework preset: Next.js. Build command `npm run build`, output is detected automatically. Node.js 22.x or newer.
3. **Environment variables** (Project → Settings → Environment Variables, Production): set `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`.
4. **Domain:** Project → Settings → Domains → add your domain, then create the DNS records Vercel shows (A record for the apex, CNAME for `www`). Choose one canonical host and redirect the other. Make sure `NEXT_PUBLIC_SITE_URL` matches it exactly.
5. **Email (Resend):**
   1. Create an account at resend.com and add your sending domain (Domains → Add Domain).
   2. Add the SPF, DKIM (and recommended DMARC) DNS records Resend shows; wait for verification.
   3. Create an API key with *sending access* only and store it as `RESEND_API_KEY`.
   4. Set `CONTACT_FROM_EMAIL` to an address on the verified domain.
6. Redeploy so the static pages pick up the variables.

Any Node.js host that supports Next.js works the same way: `npm ci && npm run build && npm start` with the environment variables set and HTTPS terminated in front.

### Production verification checklist

- [ ] `https://your-domain/` loads; header links scroll to each section; mobile menu opens/closes.
- [ ] All three product tabs switch; sidebar navigation, filters and actions respond.
- [ ] `/products/nexus`, `/products/fleetos`, `/products/insightiq`, `/privacy`, `/impressum` load; unknown URLs return 404.
- [ ] Submit the contact form with real details → email arrives in `CONTACT_TO_EMAIL`, *Reply* goes to the visitor's address.
- [ ] `https://your-domain/sitemap.xml` and `/robots.txt` show the production domain, not localhost.
- [ ] Share a link in a messenger or the Open Graph debugger → preview image and title appear.
- [ ] Response headers include `Content-Security-Policy` and `Strict-Transport-Security`.
- [ ] Run Lighthouse / PageSpeed Insights on the production URL and fix anything flagged.

## Before launch — needs company information or legal review

- [ ] **Impressum:** fill in every field in `src/content/legal.ts` (legal name and form, address, representative, register court and number, VAT ID, contact, responsible person per § 18 MStV). The legal pages show a draft banner until all fields are set.
- [ ] **Privacy Policy:** complete the placeholders (controller, DPO if required, hosting and email providers, retention periods, data processing agreements, third-country transfer safeguards for US-based providers such as Vercel and Resend, supervisory authority) and have the full text reviewed by a lawyer. A privacy page alone does not make the site GDPR compliant.
- [ ] Sign data processing agreements (Art. 28 GDPR) with the hosting and email providers.
- [ ] Decide whether a consumer dispute resolution statement (VSBG) is needed.
- [ ] Clear the ORVYN brand: trademark search, company registration, domain.
- [ ] If analytics or other non-essential cookies are added later: add consent management first and update the privacy policy.
- [ ] Replace placeholder Open Graph copy if positioning changes (`src/content/site.ts`, `src/app/opengraph-image.tsx`).

## Content rules

The product concepts (NEXUS, FLEETOS, INSIGHTIQ, AUREL) are demonstrations built by ORVYN, not client projects. All names, companies and figures in the previews are illustrative sample data and are labelled as such. Do not add client logos, testimonials or case studies unless they are real and approved.
