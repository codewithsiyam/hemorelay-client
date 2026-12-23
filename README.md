# HEMORELAY Client

**Name:** HEMORELAY — Blood Donation & Donor Management System
**Purpose:** Connecting Donors. Delivering Hope. A public website and role-based dashboard for coordinating voluntary blood donations across all 64 districts and 495 upazilas of Bangladesh.

**Live URL:** https://hemorelay.vercel.app
**API URL:** https://hemorelay-server.vercel.app

## Tech Stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 with design tokens, light/dark themes, and print styles for PDF export
- Better Auth client (email/password) with short-lived JWT Bearer tokens for business APIs
- Recharts (admin/volunteer analytics, loaded lazily via `next/dynamic`)
- Framer Motion via `LazyMotion` + `m` (restrained reveal, count-up, 3D tilt, page transitions; respects `prefers-reduced-motion`)
- Leaflet + OpenStreetMap (privacy-first district-level request map, loaded lazily — pending markers pulse with a hover preview)
- Lucide React icons, Sonner toasts, clsx + tailwind-merge

## Brand identity

Official palette: **Medical Red `#D7193F`**, **Deep Navy `#172B4D`**, **White `#FFFFFF`** (Tailwind's `rose-*` and `slate-*` ramps are re-pointed at these hues in `src/app/globals.css`; Manrope body + Montserrat headings).

All approved logo files are vector-first and live in `public/images/brand/`:

| File | Use |
| --- | --- |
| `hemorelay-primary.svg` | Full stacked logo (emblem + wordmark + subtitle + tagline) |
| `hemorelay-horizontal.svg` | Compact horizontal lockup for tight bars/cards |
| `hemorelay-icon.svg` | Emblem only — sidebar, mobile bar, loader, avatar-sized spots |
| `hemorelay-monochrome.svg` | Single-colour variant using `currentColor` |
| `favicon.svg` | Rounded white tile favicon (referenced in metadata) |
| `hemorelay-logo.png` | Hi-res transparent PNG (Open Graph card, external sharing) |
| `icons/` | PWA/favicon PNG set (`icon-192`, `icon-512`, `icon-512-maskable`, `apple-touch-icon`, 16/32 favicons, `.ico`) |

The React wrapper is `src/components/brand/Logo.tsx` (`variant="full" | "horizontal" | "emblem"`), and `src/app/favicon.ico` carries the same emblem.

## Key Features

- **Public website** — responsive navbar and footer with HEMORELAY brand and X mark, hero with Join as a Donor / Search Donors / View Emergency Requests actions, live database-backed stats (never estimated), how-it-works section, recent pending requests, contact form with optional public contact info, and a floating blood donation assistant.
- **Blood donation guide** — dedicated public `/donation-guide` page covering eligibility basics, the 8 blood-group compatibility table, preparation tips, what happens during donation, aftercare, the 120-day interval, and FAQs with a medical disclaimer.
- **Public pending requests** — `pending` requests only from the public API, with blood group / district / urgency filters, pagination, an accessible district-cluster map, and private details available after sign-in.
- **Private request details & claim** — full request information, status history, atomic one-click claim modal (read-only donor identity), assigned donor Done/Cancel controls, requester Cancel for pending requests, and share/copy/WhatsApp helpers.
- **Donor search** — dependent 64-district / 495-upazila selects, results shown only after the form is submitted, compatible blood-group matching, 120-day availability status, browser geolocation resolved to the nearest district, pagination, print-to-PDF export, and up to 6 saved filter sets stored locally in the browser.
- **Authentication** — registration matching the PDF fields (name, email, ImageBB avatar upload with preview/URL fallback, 8 blood groups, district, upazila, password + confirm password with strength meter), login with show/hide password and safe same-origin `next` redirects, and guest redirection for signed-in users.
- **Dashboard shell** — responsive sidebar-based layout (drawer on mobile), role-aware navigation, blocked-account notice, notifications bell in both the sidebar and the mobile top bar, theme toggle, and direct-route/refresh support.
- **Donor dashboard** — welcome banner, quick actions, maximum 3 recent own requests (hidden when none), 120-day recovery/eligibility tracker, completed-donation history timeline (from the private pledged scope), digital donor card, and quick links.
- **My Donation Requests** — tabs for requests I created and requests I claimed (pledged), status filter, pagination, and status-aware actions (Edit/Delete only while `pending`).
- **Create / Edit request** — all required fields with validation and future-date enforcement; no status field; edit blocked for non-pending requests.
- **Admin & volunteer** — overview stat cards and daily/weekly/monthly charts; All Users with search, status filter, pagination, CSV export, and a three-dot menu (Block/Unblock, Make Donor, Make Volunteer, Make Admin); All Blood Donation Requests with filters, status transitions, CSV export, and admin-only edit/delete; admin Contact Messages inbox (filter by new/reviewed, mark reviewed/new, reply link); admin Audit Activity Logs.
- **Profile** — read-only by default → Edit → Save → read-only, email always locked, avatar upload/URL, availability toggle, and a printable donor card for donors.
- **Funding** — private funding history with pagination, verified total, Stripe Checkout contribution modal, polling/banners while webhook verification is pending, clear failure/canceled/unavailable states, and a printable/PDF receipt for verified payments. Browser redirects never count as payment proof.
- **Blood donation assistant** — floating chat dialog with all four suggested topics, typing indicator, medical disclaimer, and curated fallback when no AI provider is configured.
- **SEO & sharing** — per-route metadata for public pages, `robots.txt`, `sitemap.xml`, and a generated Open Graph/Twitter card image embedding the official logo.
- **Experience & interaction polish** — 3D parallax droplet hero with live stats count-up, scroll reveals, 3D tilt cards, heart-beat brand loader with layout-matching skeletons, mobile quick bottom bar, mobile card view for all data tables, command palette (`Ctrl/Cmd + K`), URL-synced donor search (shareable links reproduce results), 3-step Create Request wizard with live summary and browser-local draft autosave, optimistic Done/Cancel/claim updates with rollback + toast on failure, flippable 3D Digital Donor Card, interactive blood-group compatibility widget and animated donation pipeline on the Donation Guide and request details, and an animated "Verified" stamp on funding receipts (hidden when printing).
- **Chatbot** — lazy-loaded via `next/dynamic` so it stays out of the initial page bundle.
- **Eligibility calculator** — client-only widget on `/donation-guide`: checks age, weight, 120-day whole-blood interval and common health flags, shows an estimated next eligible date, and states clearly that the blood bank clinician makes the final decision. No data leaves the browser.
- **Share & QR poster** — "Share / QR Poster" on request details generates a QR code, WhatsApp/Facebook/native-share/copy actions, and a printable A4 poster flyer (hidden iframe print, no navigation).
- **Add to Calendar (.ics)** — generates a calendar event with a 2-hour reminder for pending/in-progress requests, in Asia/Dhaka time.
- **Milestone badges & printable certificate** — donors unlock First Drop, Life Saver (3), Community Guardian (5), Blood Champion (10) and HEMORELAY Legend (20) from real completed donations (`GET /api/users/me/impact`), and print a Life Saver Certificate once at least one donation is completed.
- **Thank-you / feedback** — requesters rate a completed donation (1–5 stars + optional message, one per request); the assigned donor is notified, and the feedback stays visible to the requester, donor and staff.
- **Urgency & units needed** — create/edit request forms add priority (normal / urgent / critical) and units needed (1–10); badges and details show on public lists and the request page. Smart matching sends an in-app notification to compatible active donors when a request is created.
- **Temporary pause / vacation mode** — donors can set a pause-until date in Profile; paused donors are hidden from donor search and smart matching until the date passes, and resume instantly by clearing the date.
- **Response analytics** — admin/volunteer dashboard panel (lazy-loaded Recharts bar chart) shows completion rate, cancellation rate, average time to claim, demand by district, top donors and requester rating from real data (`GET /api/dashboard/analytics`).
- **Spam reports & moderation** — signed-in users can report a suspicious request or account; admins review open/resolved/dismissed reports at `/dashboard/reports`, resolve or dismiss with an optional note, and actions are audited.
- **Blood drives & camps** — public `/blood-drives` page lists verified drives with capacity progress and sign-in registration/cancel; admins publish drives, see registrations, and mark drives completed/canceled/reopened at `/dashboard/blood-drives` (audited).
- **Private coordination chat** - once a donor claims a request, the requester and the assigned donor get a private chat on the request page (polling refresh, Enter to send, notifications with deep links, read-only staff moderation view).
- **Donation centre locator** - `/donation-guide` includes a district-aware locator that opens live Google Maps searches for blood banks, transfusion centres, hospitals, and Red Crescent units without storing unverified phone numbers.
- **Password reset** - "Forgot password?" on `/login` opens `/forgot-password`, which emails a 1-hour reset link (Resend on the server); `/reset-password` validates the token and sets a new password with confirmation and strength rules.
- **Instant coordination chat** - `RequestChat` streams new messages over Server-Sent Events (fetch stream with the Authorization header, auto-reconnect) with a slower visibility-aware poll as a fallback; messages arrive in about a second without reloads and are de-duplicated by id.
- **Map preview + offline support** - the donation centre locator embeds a live, keyless Google Maps preview for the selected district alongside the search links. A production-only service worker (`public/sw.js`) adds an `/offline` fallback page and caches static assets only (never API responses, dashboards, or HTML pages).
- **CI** - `.github/workflows/ci.yml` runs `tsc --noEmit`, ESLint, and the production build on every push/PR to `main`.

## Key npm packages

- Runtime: `next`, `react`, `react-dom`, `better-auth`, `zod`, `qrcode`, `leaflet`, `recharts`, `framer-motion`, `lucide-react`, `sonner`, `clsx`, `tailwind-merge`.
- Development: `typescript`, `tailwindcss`, `@tailwindcss/postcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/leaflet`, `@types/qrcode`.

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and set only public `NEXT_PUBLIC_*` values. **Never place secrets in `NEXT_PUBLIC_*` variables or commit `.env` files.**

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

For the deployed frontend, `NEXT_PUBLIC_API_BASE_URL` points to the deployed API (for example `https://hemorelay-server.vercel.app`) and `NEXT_PUBLIC_SITE_URL` to the frontend URL.

## Local Development & Checks

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

There is no separate client unit-test runner; automated checks are TypeScript strict checking, ESLint, and the production Next.js build (also run in GitHub Actions CI). Browser and end-to-end verification is performed with Playwright against the running client and API.

`/api/auth/*` is proxied by a Next.js route handler (`src/app/api/auth/[...all]/route.ts`) to the API server so Better Auth cookies stay on the frontend origin across deployments.
