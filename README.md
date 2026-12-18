# Gitanjali Dance Academy

| Folder | What it is | Stack |
|---|---|---|
| `gitanjali-web/` | Public website (`/`, `/classical`, `/freestyle`) and, from Phase 3, the admin dashboard at `/admin` | Next.js 16, React 19, Tailwind CSS 4 |
| `gitanjali-api/` | Backend API: leads, students, batches, fees, attendance, CMS, Razorpay | Spring Boot 3.5, Java 21, MySQL (from Phase 2) |

## How Gitanjali works

Gitanjali is one teacher, Geeta, with no studio:

- **Home classes** for children (under 13): Geeta visits homes across Chennai. Admin › Settings › *Areas for home classes* lists the neighbourhoods; leave it empty to say "across Chennai".
- **Online classes** on live video call for every age.
- Every class has an **online fee** and an optional **home fee** (empty = online only, e.g. Zumba). Students have a mode, and monthly fees follow it unless a fee override is set.
- **Choreography** for weddings and sangeet, events, schools and colleges: the `/choreography` page sends a *choreography* lead (event type, date, group size, place). Price on request.

Batches remain in the admin for grouping attendance; the public site no longer shows a timetable.

## Run locally

Website:

```bash
cd gitanjali-web
npm install
npm run dev            # http://localhost:3000
```

API (needs JDK 21; this machine's default JAVA_HOME is JDK 17, so point it at 21 first):

1. Copy `gitanjali-api/.env.example` to `gitanjali-api/.env` and fill in `DB_USER` / `DB_PASSWORD` for the MySQL server on port 3306, plus `ADMIN_USERNAME`, `ADMIN_PASSWORD` (8+ characters) and `ADMIN_TOKEN_SECRET` (32+ random characters). The file is gitignored.
2. Start it. On first start it creates the `gitanjali` database, runs the Flyway migrations (tables plus placeholder content) and creates the admin account from `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
3. Sign in at http://localhost:3000/admin (or :3100 if that is where the site runs).

```bash
cd gitanjali-api
export JAVA_HOME="/c/Program Files/Microsoft/jdk-21.0.12.101-hotspot"
mvn spring-boot:run    # http://localhost:8080/api/public/health
mvn test               # unit tests
```

Try a lead by hand:

```bash
curl -i -X POST http://localhost:8080/api/public/leads -H "Content-Type: application/json" \
  -d '{"name":"Test","phone":"98765 43210","ageGroup":"Adult (18+)","programId":"kathak","intent":"trial","style":"classical"}'
```

## API (Phase 2)

| Endpoint | Purpose |
|---|---|
| `GET /api/public/health` | Health check |
| `POST /api/public/leads` | Trial / admission form. Validates the Indian mobile number, rate-limited (8 per IP per 10 min), hidden honeypot field for bots, a repeat submission from the same phone within 30 min updates the same lead. Returns 201 (new) or 200 (merged). |
| `POST /api/public/clicks` | Counts WhatsApp / phone link taps (no personal data). Sent with `navigator.sendBeacon`. |
| `POST /api/public/admissions/order` | "Enrol now" with online payment: saves the lead, then opens a Razorpay order for admission fee + first month. Same validation and rate limit as leads. |
| `POST /api/public/admissions/verify` | Checks the Razorpay Checkout signature and marks the admission paid. |
| `POST /api/public/razorpay/webhook` | Razorpay events (`order.paid`, `payment_link.paid`, `payment_link.expired`, `payment_link.cancelled`). Every event is checked against `RAZORPAY_WEBHOOK_SECRET`; repeats are harmless. |
| `GET /api/public/site` | Everything the public website shows (settings, classes, batches with live seats left, teachers, reviews, FAQs, events, gallery). The site caches it for about a minute and falls back to built-in content if the API is down. |
| `/api/admin/**` | Admin only (session cookie): auth, dashboard, leads (+ convert to student), students, fees, programs, batches, attendance, CMS items, settings, photo uploads. |

Tables: `programs`, `batches`, `leads` (status NEW → CONTACTED → TRIAL_BOOKED → TRIAL_DONE → ENROLLED / LOST, follow-up date, notes, UTM), `contact_clicks`, `students`, `attendance`, `cms_items`, `site_settings`, `admin_users`, `fee_invoices` (one row per fee: admission, monthly or one-off; DUE / PAID / WAIVED / CANCELLED), `payments` (every Razorpay order and payment link).

## Admin (Phase 3)

`/admin` in the website, signed in with the single admin account.

| Screen | What it does |
|---|---|
| Dashboard | Leads waiting for a call, new leads this week, 30-day conversion, WhatsApp taps, active students, follow-ups due, today's classes, lead sources |
| Leads | Filter by status / style, search, call or WhatsApp in one tap, set status, follow-up date and notes, enrol as a student |
| Students | Search and filter, add / edit, fee override, attendance % for the last 30 days |
| Attendance | Today's classes, tap Present / Absent per student, built for the phone |
| Batches | Timings, capacity, live seats left, hide from the website |
| Website: Classes (online and home fee), Reviews, FAQs, Events, Gallery | Edit what the landing pages show, with photo uploads |
| Settings | Phone, WhatsApp number, address, admission fee, offer banner, hero photos, headline numbers, change password |

Security: bcrypt-hashed password, signed session token in an httpOnly `SameSite=Strict` cookie (`COOKIE_SECURE=true` in production), 5 sign-in attempts per 15 minutes, CORS allowlist, uploads checked by file content.
Uploaded photos are stored in `gitanjali-api/uploads/` (gitignored) and served at `/uploads/...`; back this folder up in production.

## Fees and online payments (Phase 4)

Online payment switches on when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set in `gitanjali-api/.env` (use `rzp_test_...` keys first). Without them the site works as before: "Enrol now" sends an admission request and fees are recorded by hand.

- **Enrol now on the website**: shows admission fee + first month, then opens Razorpay Checkout (UPI, cards, net banking). The lead is saved before payment, so an abandoned payment is still a lead, with a "Pay now" retry. Paid leads show "Paid ₹X online" in Leads.
- **Enrolling a paid lead** records the payment as two paid fees on the new student (admission + first month).
- **Fees screen** (`/admin/fees`): pick a month, "Create December fees" adds one fee per active student at their rate (the student's fee override, else the class fee), due on the 10th (`FEES_DUE_DAY`). Running it again only adds fees for new students. Then per fee: **Mark paid** (cash, UPI, bank, with date and reference), **Send link** (Razorpay payment link, copy or send on WhatsApp), **Check payment**, **Waive / cancel / delete**. **Add a charge** covers costumes, exams, recitals.
- **Dues**: overdue fees are red on the Fees screen, the student's page shows their fee history and outstanding amount, and the dashboard shows collected this month, still due and overdue.
- **Webhooks** (production): in Razorpay Dashboard → Webhooks, add `https://<api-domain>/api/public/razorpay/webhook` with the four events above and put its secret in `RAZORPAY_WEBHOOK_SECRET`. On localhost Razorpay cannot reach the API: Checkout payments are still confirmed in the browser, and "Check payment" updates payment links.
- A fee paid through Razorpay cannot be moved back to due from the admin; refund it in Razorpay instead.

## SEO (Phase 5)

- `sitemap.xml`, `robots.txt` (admin and API kept out of search), canonical URLs, Open Graph / Twitter tags on every page.
- Share images in each page's look (`src/app/**/opengraph-image.tsx`) and a gold "G" icon (`icon.tsx`, `apple-icon.tsx`), generated at build time.
- Structured data (`src/lib/seo.tsx`): the academy as a `LocalBusiness` with its classes and monthly fees on every landing page, plus `FAQPage` on the classical and freestyle pages. It is built from Admin > Settings, so **fill in the real phone, address, email, Instagram and YouTube there before launch**: search engines show what is published.
- `NEXT_PUBLIC_SITE_URL` must be the real address in production (the Docker setup sets it from `DOMAIN`).
- After launch: add the site to Google Search Console and submit `https://<domain>/sitemap.xml`; create or claim the Google Business Profile with the same name, address and phone as the site; check pages in the Rich Results Test.

## Deploy (Phase 5)

Everything runs on one Linux server with Docker (2 GB RAM is enough) from `deploy/`: MySQL, the API, the website, and Caddy, which gets the HTTPS certificate automatically. The website and API share one domain (Caddy sends `/api/*` and `/uploads/*` to the API), so there is no cross-site cookie or CORS setup. Only ports 80 and 443 are open; the database is not reachable from outside.

1. Point the domain's DNS `A` record (and `www`) at the server.
2. Copy this project to the server, then:
   ```bash
   cd deploy
   cp .env.example .env     # fill in DOMAIN, passwords, ADMIN_*, RAZORPAY_* (see comments)
   docker compose up -d --build
   ```
3. Open `https://<domain>/admin`, sign in, change the password, and fill in Settings (phone, WhatsApp, areas for home classes), class fees and photos.
4. Razorpay (live keys in `.env`): add the webhook `https://<domain>/api/public/razorpay/webhook` with events `order.paid`, `payment_link.paid`, `payment_link.expired`, `payment_link.cancelled`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`. Run `docker compose up -d` after changing `.env`.
5. Backups: add `deploy/backup.sh` to cron (instructions in the file). It saves the database and uploaded photos daily for 14 days; copy them off the server as well.

Updates: copy the new code to the server and run `docker compose up -d --build` in `deploy/`. Database changes apply on start (Flyway).

Performance notes: landing pages are prerendered and refreshed from the CMS about once a minute; uploaded photos are resized and served as AVIF/WebP by Next; Caddy compresses responses; the Razorpay script loads only when someone pays.

## Where to change content (Phase 1)

Fallback text, prices, reviews and FAQs live in `gitanjali-web/src/content/site.ts`; the live values come from the admin.
Phone, WhatsApp number and address are in the `academy` object at the top: **replace the placeholders before going live**.
To add a real photo, pass `src="/images/your-photo.jpg"` to the matching `PhotoSlot` and put the file in `gitanjali-web/public/images/`.

## Enquiry form

With `NEXT_PUBLIC_API_URL` set (in `gitanjali-web/.env.local`, already set to `http://localhost:8080`), the form saves leads through the API.
If the API is unreachable the visitor sees an error with a one-tap "Send it on WhatsApp instead" link, so no enquiry is lost.
Without `NEXT_PUBLIC_API_URL`, the form goes straight to WhatsApp.

## Phases

1. ✅ Design system and landing pages (home split, classical, freestyle) with placeholder content
2. ✅ MySQL schema and leads API; enquiry form saves leads (end-to-end test against MySQL pending the `.env` file)
3. ✅ Admin dashboard: leads, students, batches, attendance, website CMS (end-to-end test against MySQL pending the `.env` file)
4. ✅ Razorpay admission and fee payments, dues tracking (live Razorpay test pending test keys; MySQL test pending the `.env` file)
5. ✅ SEO (structured data, sitemap, share images), performance, Docker deployment (deploy files not yet run: Docker is not installed on the development machine)
