# SightLine Solutions

**Tagline:** Empowering Student Innovation  
**Motto:** Learn. Build. Innovate.

Full-stack Next.js App Router, TypeScript, Tailwind CSS v4, Prisma 7, and PostgreSQL web application for SightLine Solutions.

## Features Implemented
- **Public Site (`/`, `/about`, `/services`, `/portfolio`, `/portfolio/[slug]`, `/contact`, `/privacy`, `/terms`):**
  - Clean light, dark, and system themes with accessible contrast and `prefers-reduced-motion` support.
  - Real PostgreSQL-backed portfolio gallery (published items only), search, domain/type/technology/tag filters, pagination, and honest empty states when unpopulated.
  - Direct clickable contact platforms with platform icons:
    - Email (`mailto:sightline.in@gmail.com`)
    - Calling Number (`tel:+918086587478`)
    - WhatsApp 1 (`https://wa.me/919188430145`)
    - WhatsApp 2 (`https://wa.me/919495181656`)
    - Instagram (`https://www.instagram.com/sightline.in/`)
- **Public Submission Workflows (`/request-project`, `/request-portfolio`, `/submit-idea`, `/work-with-us`):**
  - Client & server Zod validation, honeypot + fill-time checks, rate limiting (Upstash Redis or PostgreSQL fallback), optional Cloudflare Turnstile.
  - Private object storage presigned uploads with server-side magic-byte verification.
  - Cryptographic reference codes (`SL-ENQ-...`, `SL-REQ-...`, `SL-IDA-...`, `SL-WRK-...`), WhatsApp click-to-chat handoff with fallback, and non-blocking Resend notifications.
- **Protected Admin Portal (`/admin/login`, `/admin/*`):**
  - Argon2id password hashing, revocable PostgreSQL-backed HTTP-only sessions, login rate limiting, forced first-login password rotation (`/admin/change-password`), and audit logging.
  - Dashboard metrics derived strictly from PostgreSQL counts.
  - Portfolio CMS (Draft / Published / Archived, Featured flag, multi-image ordering & cover selection, alt text, SEO metadata, instant cache revalidation).
  - Categories & Tags management, 4 searchable/filterable inboxes, private signed downloads, CSV exports with formula-injection protection, and configurable site settings.

## Local Setup & Free Cloud Deployment

### 1. Provision Free PostgreSQL (Neon Recommended)
1. Create a free project on [Neon](https://neon.com) in **Singapore (`aws-ap-southeast-1`)**.
2. Copy both connection strings into `.env.local` (copied from `.env.example`):
   - `DATABASE_URL`: Neon **pooled** (`-pooler`) URL
   - `DIRECT_URL`: Neon **direct** (non-pooled) URL

### 2. Configure Object Storage (Optional in Local Dev; Required in Production)
- **Cloudflare R2 (10 GB free, $0 egress)** or **Supabase Storage S3 (1 GB free, no card)**:
  - Set `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, and `STORAGE_PUBLIC_BASE_URL`.
  - Add a 24-hour R2 lifecycle rule to auto-expire `private/quarantine/` objects.
  - Keep `private/` non-public and allow public reads only on `public/portfolio/`.
- In local development (`NODE_ENV=development`), if S3 env vars are blank, uploads safely fall back to `.local-uploads/` (gitignored).

### 3. Run Database Migrations, Seed & Admin Bootstrap
```bash
cp .env.example .env.local
# Fill DATABASE_URL, DIRECT_URL, AUTH_SECRET (32+ random chars), ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD

npm install
npx prisma migrate dev --name init
npm run db:seed
npm run db:bootstrap-admin
```
Immediately remove `ADMIN_INITIAL_PASSWORD` from `.env.local` after bootstrapping, start the app (`npm run dev`), sign in at `/admin/login`, and complete the forced password rotation.

### 4. Emergency Password Recovery
```bash
npm run admin:reset-password
```

### 5. Official Company Logo Asset
To replace the built-in vector mark with your official logo files, place your SVG/PNG assets in `public/images/` and render them inside `src/components/brand/sightline-logo.tsx` without altering aspect ratio.

### 6. Verification Commands
```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```
