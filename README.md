# PADIPS — Sustainable Stationery & Lifestyle Store

Premium multi-page e-commerce site with an Express + MongoDB backend and admin panel for **PADIPS** by Dine Areca Pvt Ltd.
React + Vite + TypeScript · Tailwind CSS · React Router · Framer Motion · Lucide · Context API + localStorage.

## Run (development)

Two terminals:

```bash
# 1) API (Express + MongoDB Atlas) — http://127.0.0.1:7493
cd server
npm install
cp .env.example .env      # then fill in MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed              # first time only: admin user, categories, products, sample posts, settings
npm run dev

# 2) Website — http://localhost:5173 (proxies /api, /uploads, /sitemap.xml to the API)
npm install
npm run dev
```

- Website: http://localhost:5173 · Admin panel: http://localhost:5173/admin
- Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`, then change the password in **Admin → Site settings**.
- If the API is offline the site still works using the bundled data in `src/data/` (blog, login and forms need the API).

## Admin panel (`/admin`)

| Section | What you can do |
|---|---|
| Dashboard | Counts, latest enquiries, quick actions |
| Blog posts | Write in Markdown with toolbar + live preview, insert images, cover image, category, tags, draft / publish / schedule, SEO panel (title, description, keywords, share image, canonical, noindex) with Google preview |
| Products | Name, prices / sale / price-on-request, images (reorder), specs, materials, features, options, stock, visibility, SEO |
| Categories | Name, card + banner image, intro, order, SEO |
| Media library | Drag & drop upload (JPG/PNG/WebP/GIF/AVIF ≤ 8 MB), alt text, copy URL, delete |
| Enquiries | Contact + quote form submissions, status, internal notes, reply by email/WhatsApp |
| Users | Customer accounts, make admin, deactivate, delete |
| Site settings | Homepage banner text, announcement bar, phone/email/WhatsApp/address, social links, shipping, demo-price notice, default SEO, change password |

Uploaded images are saved on disk in `server/uploads/YYYY-MM/` and their records in MongoDB. **Back up `server/uploads/`** along with the database.

## Email (Nodemailer)

Set the `SMTP_*` values in `server/.env` (see `.env.example`). With Gmail use `smtp.gmail.com`, port `465`, your Gmail address and a Google **App Password**. Without `SMTP_HOST`, emails are only logged in the server console.

Emails sent: new enquiry alert to `ADMIN_NOTIFY_EMAIL` + auto-reply to the customer (contact form, quote form, voice-assistant leads), welcome email on sign-up, and password-reset links (`/reset-password`). Test it in **Admin → Site settings → Email → Send test email**.

## Voice AI assistant ("Padi")

A floating **Ask Padi** button on every page. Customers speak (mic) or type in English, Tamil, Hindi, Malayalam, Telugu or Kannada; the reply is shown and read aloud.

- Speech-to-text: the browser's built-in recognition (Chrome, Edge, Safari, Android). Other browsers can type.
- Answers: Claude (`claude-opus-5-5`) via `POST /api/agent/chat`, using the live catalogue, prices, contact details, shipping rules and the **Extra knowledge** text from Admin → Site settings. It can add products to the cart, open pages, save bulk/call-back leads (→ Enquiries + email) and hand off to WhatsApp.
- Voice: the browser's voice by default; set `GOOGLE_TTS_API_KEY` for natural Google Cloud voices (Tamil sounds much better).
- Setup: add `ANTHROPIC_API_KEY` to `server/.env` (create a key at platform.claude.com) and restart the API. Usage is billed per conversation by Anthropic (and Google, if TTS is enabled); chats are rate-limited per visitor and capped at 30 questions per conversation.
- Admin: turn it on/off, rename it, edit the greeting and knowledge in **Site settings**; read every conversation in **Assistant chats**.

## Deploy on a VPS

See **[DEPLOY.md](DEPLOY.md)**: step-by-step for padips.co.in. The website and API run together on port **7493** (PM2 process `padips`, Nginx site `padips.co.in`) without affecting other projects on the server.

## Structure

```
src/
  components/
    layout/   Header (nav, Shop dropdown, mobile menu), Footer, Overlays (cart drawer, search, quick view, toasts), Layout/Page
    ui/       Primitives (Logo, Reveal, Blob, Price, Badge…), Botanical line art, ProductCard, PageHero, FormField, NewsletterForm
  context/    UIContext, CartContext, WishlistContext (persisted to localStorage)
  hooks/      useLocalStorage, useRecentlyViewed, useForm (validation)
  data/       site.ts (brand config), products.ts, content.ts (blog, offers, FAQ), legal.tsx, images.ts
  admin/      Admin panel (lazy-loaded): Dashboard, Posts/PostEditor, Products/ProductEditor, Categories, MediaLibrary, Enquiries, Users, Settings
  lib/        api.ts (fetch client), remoteData.ts (loads live catalogue + settings), markdown.ts
  pages/      Blog, BlogPost, Home, Shop (also powers collection pages), ProductDetail, About, Sustainability,
              CorporateGifting, Contact, Wishlist, Cart, Checkout, FAQ, Legal (4 policies), NotFound
  styles/     index.css (design tokens, components)
```

## Before launch — replace demo content

| What | Where |
| --- | --- |
| **Prices, sale prices, specs** (all demo) | `src/data/products.ts` |
| Offer banners / discounts (demo) | `src/data/content.ts` → `OFFERS` |
| Blog articles (sample) | `src/data/content.ts` → `POSTS` |
| Photography (Unsplash placeholders) | `src/data/images.ts` — one registry for all images |
| Shipping threshold, WhatsApp number, social links, map | `src/data/site.ts` |
| Hide "demo pricing" notes | `SITE.showDemoNotice = false` |
| Policy text (template — needs legal review) | `src/data/legal.tsx` |
| WhatsApp on corporate enquiry form | `ENABLE_WHATSAPP_ENQUIRY` in `src/pages/CorporateGifting.tsx` |

## Notes

- **Checkout is demo-only.** No payment details are collected or sent. Connect a payment gateway and order backend before going live. The confirmation screen lets customers send their order via WhatsApp or email.
- Contact / corporate forms validate on the client and then hand the message to WhatsApp or email (no backend yet).
- Newsletter sign-ups are stored in the browser until an email provider is connected.
- `public/_redirects` (Netlify) and `vercel.json` (Vercel) provide SPA route fallbacks.

---

## Brief alignment (v2 — Premium Eco-Minimalist)

- **Palette:** Forest Green `#285C43` (match to final logo artwork), White `#FFFFFF`, Charcoal `#252A27`, Kraft Beige `#E9DFC9`, Sage `#A5B99A`, Terracotta `#C9825B` — tokens in `tailwind.config.js`.
- **Typography:** Manrope (headings, `font-display`) + Inter (body, `font-sans`).
- **Categories:** Notebooks & Journals · Planners & Calendars · Pens & Pencils · Recycled Copier Paper · Stationery Kits · Eco-friendly Accessories · Corporate Gift Sets (`src/data/products.ts`). New categories only need an entry in `CATEGORIES` — routes are generic (`/collections/:slug`).
- **B2B products:** set `quote: true` on a product to hide the price/cart and show *Request a Quote* (e.g. Recycled A4 Copier Paper, Employee Welcome Kit).
- **Corporate Solutions** (`/corporate-solutions`): enquiry type, quantity, budget, order frequency, required-by date and logo/brief upload. Links can pre-fill the form: `/corporate-solutions?type=copier-paper&product=...#quote`.
- **Phase 1 limitations:** no backend yet — enquiries are sent via email/WhatsApp (the uploaded logo must be attached to the email), checkout is demo-only, and accounts/order tracking route customers to support until an e-commerce backend is connected.

## SEO & performance approach

- Per-page `<title>`, meta description, Open Graph tags and canonical URL (`Page` component, `src/components/layout/Layout.tsx`). Set the live domain in `SITE.url` (`src/data/site.ts`).
- `schema.org/Product` structured data on every product page (`src/components/seo/ProductJsonLd.tsx`); quote-only products are published without a price.
- `public/robots.txt` and `public/sitemap.xml` (regenerate when products change; update the domain).
- **Google Analytics 4:** create `.env.production` with `VITE_GA_ID=G-XXXXXXXXXX` — page views are tracked on every route change (`src/lib/analytics.ts`).
- **Google Search Console:** add the verification meta tag in `index.html` (placeholder comment included) and submit `sitemap.xml`.
- **Indexing recommendation:** this is a client-rendered React SPA. Google renders JavaScript, but for the most reliable indexing of product and category pages we recommend pre-rendering (e.g. `vite-plugin-ssr`/`vike`, or `react-snap`) or moving to an SSR framework such as Next.js before launch, or hosting the catalogue on a headless commerce platform (Shopify / WooCommerce) with this front end.
- **Performance:** images are lazy-loaded and served at responsive widths; replace the Unsplash placeholders with optimised PADIPS product photography (WebP/AVIF, ~1400px max) before launch.
