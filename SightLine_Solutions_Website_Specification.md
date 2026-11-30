# SightLine Solutions --- Website Product & Technical Specification

**Brand:** SightLine Solutions\
**Tagline:** Empowering Student Innovation\
**Motto:** Learn. Build. Innovate.\
**Recommended stack:** Next.js App Router, TypeScript, Tailwind CSS,
shadcn/ui, PostgreSQL, Prisma.

## 1. Vision

Create a premium, responsive, production-ready website for SightLine
Solutions. It must communicate trust, technical capability, and
student-friendly support. This is a real application, not a static
mock-up.

**Non-negotiable requirements** - No mock portfolio entries,
testimonials, customer counts, enquiries, job openings, or fabricated
statistics. - All submissions and admin changes must persist in a real
database. - Show honest empty states when there is no content. - Only
published portfolio projects appear publicly. - Secure server-side admin
authentication and authorization. - Fully responsive layouts and fully
designed light and dark themes. - Accessible forms, keyboard navigation,
focus states, readable contrast, and reduced-motion support. - Never
hardcode credentials, API keys, database URLs, or other secrets.

## 2. Brand system and business content

  Item         Specification
  ------------ ------------------------------------------
  Brand        SightLine Solutions
  Tagline      Empowering Student Innovation
  Motto        Learn. Build. Innovate.
  Royal blue   `#2563EB`
  Navy         `#0F172A`
  Cyan         `#06B6D4`
  Typography   Poppins headings; Inter body
  Instagram    `@sightline.in`
  Website      `https://sightlinesolutions.netlify.app`
  WhatsApp 1   `+91 9495181656`
  WhatsApp 2   `+91 9188430145`

Use the official logo asset supplied by the company. Do not distort it.
Do not invent awards, testimonials, performance statistics, or client
claims.

**Service areas:** AI/ML, Deep Learning, Data Science, Computer Vision,
Python/software development, web/mobile applications, Cyber Security,
IoT, embedded systems, microcontrollers, ECE-related projects,
academic/mini/main/final-year/IEEE/research projects, project
documentation, seminar reports, presentations, and viva preparation. Do
not advertise Civil or Mechanical project development.

## 3. Recommended technology

  -----------------------------------------------------------------------
  Layer                               Technology
  ----------------------------------- -----------------------------------
  Framework                           Next.js App Router + TypeScript

  UI styling                          Tailwind CSS

  Components                          shadcn/ui + Radix UI

  Animation                           Motion / Framer Motion, used
                                      sparingly

  Icons                               Lucide

  Database                            PostgreSQL

  ORM                                 Prisma

  Authentication                      Auth.js credentials flow or
                                      equivalent secure server-side
                                      sessions

  Password hashing                    Argon2id (preferred) or bcrypt

  Validation                          Zod

  Forms                               React Hook Form + Zod

  File storage                        S3-compatible object storage or
                                      Cloudinary

  Email                               Resend or another configured
                                      transactional email provider

  Hosting                             Vercel or compatible Node.js
                                      hosting

  Monitoring                          Sentry or equivalent
  -----------------------------------------------------------------------

Check current pricing, limits, data region, and production suitability
before choosing providers.

## 4. Sitemap and routes

### Public navigation

Home, About, Services, Portfolio, Request a Project, Submit an Idea,
Work With Us, Contact, WhatsApp Community, theme toggle. Keep Admin
Login discreet in the footer or at a dedicated route.

### Routes

-   `/` --- Home
-   `/about` --- Company and approach
-   `/services` --- Service categories and process
-   `/portfolio` --- Published portfolio gallery
-   `/portfolio/[slug]` --- Project details
-   `/request-project` --- Project enquiry
-   `/request-portfolio` --- Request a listed portfolio project
-   `/submit-idea` --- Submit an idea
-   `/work-with-us` --- Collaboration/application form
-   `/contact` --- Contact details
-   `/privacy` and `/terms` --- Legal pages
-   `/admin/login` --- Admin login
-   `/admin` --- Protected dashboard
-   `/admin/portfolio` --- Portfolio management
-   `/admin/portfolio/new` --- Create portfolio item
-   `/admin/portfolio/[id]/edit` --- Edit portfolio item
-   `/admin/enquiries` --- Project enquiries
-   `/admin/ideas` --- Idea submissions
-   `/admin/applications` --- Work With Us submissions
-   `/admin/settings` --- Configurable site settings

Protect every admin route and every admin server action/API endpoint.
Hiding a link is not access control.

## 5. Visual design and UX

Create a high-end technology-studio aesthetic: - Clear typography,
generous spacing, balanced grid layouts, consistent radii. -
Royal-blue/cyan accents against clean light surfaces and deep navy dark
surfaces. - Subtle gradients, restrained glow, polished hover/focus
states. - Strong responsive behavior from small phones to wide
desktops. - Real, admin-uploaded project images; no random imagery
presented as actual project work. - Avoid clutter, excessive neon,
oversized blur, and distracting animation.

### Home page

1.  Hero with a concise value proposition and "Explore Portfolio" /
    "Start a Project" CTAs.
2.  Services overview with links to details.
3.  Featured portfolio populated only from published, featured database
    entries.
4.  How it works: enquiry, requirement discussion, planning,
    development/support, delivery---confirm this matches the actual
    business process.
5.  Why SightLine: factual strengths such as technical guidance,
    documentation, project explanation, and post-delivery support.
6.  Submit-an-idea CTA.
7.  WhatsApp community CTA.
8.  Contact section.
9.  Footer with navigation, social links, legal links, and discreet
    admin login.

### Portfolio experience

-   Search by project title and keywords.
-   Filter by domain, technology, tags, and project type.
-   Sort by newest or featured.
-   Responsive cards and individual detail pages.
-   Detail page fields: overview, problem, objectives, features,
    technology stack, images, and status where appropriate.
-   "Request this project" and "Discuss a similar idea" actions.
-   Draft/archived/private entries must never appear publicly.
-   If no projects exist, show a designed empty state and a CTA to
    enquire.

### Motion

Use subtle section reveals, card hover states, responsive menu
transitions, and smooth theme changes. Respect `prefers-reduced-motion`;
avoid scroll hijacking and animation that delays interaction.

## 6. Light and dark themes

Provide a visible, accessible toggle. Prefer Light / Dark / System
modes; if only two modes are offered, choose a sensible initial mode
from system preference.

-   Use shared CSS variables/design tokens for every color.
-   Persist the visitor's preference locally.
-   Apply the theme early to prevent a flash of the wrong theme.
-   Keep theme state consistent across public and admin routes.
-   Test body, navigation, footer, cards, dialogs, dropdowns, forms,
    placeholders, validation states, focus rings, tables, badges,
    empty/loading/error states, icons, image captions, and admin pages
    in both modes.
-   Do not merely invert colors. Check contrast and readability for
    every component.
-   Theme toggle must work by keyboard and have an accessible label.

## 7. Public features and workflows

### 7.1 Project Enquiry Form --- WhatsApp handoff

Fields: - Name (required) - WhatsApp/mobile number (required) - Email
(optional) - College/institution (optional) - Branch/domain (required) -
Project type: Mini, Main/Final Year, IEEE, Research, Other -
Technologies (optional) - Project title/idea (required) -
Requirements/description (required) - Budget range and deadline
(optional) - Attachment (optional, strict limits) - Consent to be
contacted (required)

Workflow: 1. Client-side validation for usability and server-side
validation for security. 2. Apply rate limiting and spam protection. 3.
Save the enquiry to PostgreSQL before redirecting. 4. Generate a
reference number. 5. Build a URL-encoded WhatsApp click-to-chat message
using the configured business number. 6. Open WhatsApp after successful
save; provide a normal fallback link if pop-ups are blocked. 7. Show an
on-site confirmation with the reference number. 8. Send an admin
notification if email is configured.

WhatsApp click-to-chat does **not** send the message automatically. The
visitor must press Send in WhatsApp. Do not lose the database submission
if the visitor closes WhatsApp.

Pattern:
`https://wa.me/<international-number>?text=<url-encoded-message>`

### 7.2 Join WhatsApp Group

-   Add "Join WhatsApp Community" actions in the header/footer and a
    home section.
-   Use the official invite URL from an environment variable or admin
    setting.
-   Open safely in a new tab.
-   Do not automatically add people to a group.

### 7.3 Explore Portfolio

-   Read from the production database.
-   Public queries return published projects only.
-   Include search, filters, tags, pagination, and project details.
-   If there are no matching results, show an honest empty state and
    enquiry CTA.

### 7.4 Request a Portfolio Project

Fields: name, phone, email, selected project (preselected when launched
from a project page), intended use/modifications, preferred contact
method, notes, consent.

Save the request, associate it with the portfolio item, generate a
reference number, and offer WhatsApp follow-up. Display it in the admin
inbox. State that a listing does not guarantee availability, identical
delivery, or rights to reuse; confirm scope and permissions separately.

### 7.5 Submit Ideas

Fields: name, email/phone, idea title, domain, problem, proposed
solution, technologies, intended users/impact, optional
reference/attachment, consent.

Persist submissions and provide a reference number. Notify the admin if
configured. Warn visitors not to submit passwords, private keys,
sensitive personal data, or material they are not authorized to share.
State that submitting an idea does not automatically transfer
intellectual-property ownership; collaboration terms must be agreed
separately.

### 7.6 Work With Us

Support genuine collaboration, internships, freelance contributions,
mentors, and partnerships. Do not display fake vacancies.

Fields: name, email, optional phone, interest area, skills/experience,
optional GitHub/LinkedIn/portfolio links, availability, message,
optional resume, consent.

Persist applications and let admins review, add notes, and update
status. If no vacancies are open, invite general collaboration profiles
without implying employment is guaranteed.

### 7.7 Contact

Show both official WhatsApp numbers, Instagram
`https://www.instagram.com/sightline.in/`, website, and enquiry links.
Provide copy-to-clipboard actions if useful.

## 8. Admin portal

### Capabilities

-   Secure login/logout and session management.
-   Dashboard metrics calculated from real records only.
-   Portfolio create, edit, preview, publish/unpublish,
    feature/unfeature, archive, and delete.
-   Upload/reorder images, edit captions and alt text.
-   Manage categories and tags.
-   Enquiry, portfolio request, idea, and application inboxes.
-   Search, filters, sorting, pagination, admin notes, status changes.
-   Optional CSV export with authorization.
-   Site settings for contact details, social links, community invite,
    and SEO defaults.
-   Audit log for important admin actions.

### Portfolio editor

Fields: title, unique slug, short summary, full description, problem
statement, objectives, features, category, technologies, project type,
cover image, gallery images, image alt text/captions, optional demo URL,
optional public repository URL, featured flag, status
(Draft/Published/Archived), SEO title/description, timestamps.

Only publish content that is accurate and approved. Do not expose
private client data, credentials, source code, or confidential material.

### Dashboard metrics

Published projects, drafts, new enquiries, pending portfolio requests,
unreviewed ideas, and new applications. All metrics must be
database-derived; show zero when the count is zero.

## 9. Admin credentials and security

The requested admin email is `sightline.in@gmail.com`. The initial
password must be provided locally through environment configuration, not
embedded in source code.

**Important:** The password was shared in chat. Rotate it before
production use. Do not copy the shared password into this document,
source code, database, frontend bundle, Git history, or logs.

Recommended bootstrap: 1. Set `ADMIN_EMAIL` and a new
`ADMIN_INITIAL_PASSWORD` in a private local `.env.local` or deployment
secret manager. 2. On first bootstrap, hash the password using Argon2id
(or bcrypt with a strong work factor). 3. Store only the password hash
in PostgreSQL. 4. Require a password change on first login and then
disable/remove the bootstrap secret. 5. Use server-side sessions and
HTTP-only, Secure (production), SameSite cookies. 6. Add login rate
limiting, session expiry, logout invalidation, generic login errors, and
appropriate CSRF protections. 7. Never expose secrets through
`NEXT_PUBLIC_*` variables. 8. Keep a documented secure password rotation
and recovery process.

### `.env.example` template

``` dotenv
# App
NODE_ENV=development
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/sightline?schema=public"

# Authentication — set real values privately
AUTH_SECRET="REPLACE_WITH_LONG_RANDOM_SECRET"
ADMIN_EMAIL="sightline.in@gmail.com"
ADMIN_INITIAL_PASSWORD="SET_A_NEW_STRONG_PASSWORD_LOCALLY"

# Public business links
NEXT_PUBLIC_WHATSAPP_PRIMARY="919495181656"
NEXT_PUBLIC_WHATSAPP_SECONDARY="919188430145"
NEXT_PUBLIC_INSTAGRAM_URL="https://www.instagram.com/sightline.in/"
NEXT_PUBLIC_WHATSAPP_GROUP_URL="SET_OFFICIAL_INVITE_URL"

# Object storage — configure the selected provider
STORAGE_BUCKET=""
STORAGE_REGION=""
STORAGE_ACCESS_KEY_ID=""
STORAGE_SECRET_ACCESS_KEY=""
STORAGE_PUBLIC_BASE_URL=""

# Email notifications
EMAIL_API_KEY=""
ADMIN_NOTIFICATION_EMAIL="sightline.in@gmail.com"
EMAIL_FROM=""

# Optional bot protection
TURNSTILE_SECRET_KEY=""
NEXT_PUBLIC_TURNSTILE_SITE_KEY=""
```

`.env.example` contains placeholders only. Create `.env.local`, add it
to `.gitignore`, and configure production secrets in the hosting
provider's secret manager. Validate mandatory environment variables at
startup and fail clearly if production configuration is missing.

## 10. Database design

Use PostgreSQL and Prisma migrations. Suggested entities:

**AdminUser:** id, email (unique), passwordHash, role,
mustChangePassword, createdAt, updatedAt, lastLoginAt.

**PortfolioProject:** id, title, slug (unique), summary, description,
problemStatement, objectives, features, categoryId, projectType,
technologies, featured, status, SEO fields, createdAt, updatedAt,
publishedAt.

**PortfolioImage:** id, projectId, storageKey, URL, altText, caption,
sortOrder, createdAt.

**ProjectEnquiry:** id, referenceCode (unique), name, phone, email,
institution, domain, projectType, technologies, title, description,
budgetRange, deadline, attachmentKey, status, adminNotes, timestamps.

**PortfolioRequest:** id, referenceCode, portfolioProjectId, name,
phone, email, requirements, preferredContact, status, adminNotes,
timestamps.

**IdeaSubmission:** id, referenceCode, name, email, phone, title,
domain, problem, proposedSolution, technologies, intendedImpact,
attachmentKey, status, adminNotes, timestamps.

**CollaborationApplication:** id, referenceCode, name, email, phone,
interestArea, skills, portfolioUrl, availability, message, resumeKey,
status, adminNotes, timestamps.

**SiteSetting:** id, key (unique), value, updatedAt.

**AuditLog:** id, adminUserId, action, entityType, entityId, metadata,
createdAt. Never log passwords, tokens, or unnecessary personal data.

Add indexes for slugs, statuses, dates, categories, and search fields.
Define foreign keys and deletion behavior deliberately. Use migrations;
do not manually alter production schema.

## 11. Application architecture

Suggested structure:

``` text
src/
  app/
    (public)/
      page.tsx
      about/page.tsx
      services/page.tsx
      portfolio/page.tsx
      portfolio/[slug]/page.tsx
      request-project/page.tsx
      request-portfolio/page.tsx
      submit-idea/page.tsx
      work-with-us/page.tsx
      contact/page.tsx
    admin/
      login/page.tsx
      (protected)/
        layout.tsx
        page.tsx
        portfolio/page.tsx
        portfolio/new/page.tsx
        portfolio/[id]/edit/page.tsx
        enquiries/page.tsx
        ideas/page.tsx
        applications/page.tsx
        settings/page.tsx
    api/
  components/
    layout/
    navigation/
    theme/
    forms/
    portfolio/
    admin/
    ui/
  lib/
    auth/
    db/
    validation/
    storage/
    email/
    whatsapp/
    rate-limit/
    env.ts
  server/
    actions/
    services/
  styles/
prisma/
  schema.prisma
  migrations/
public/
  images/
```

Architecture rules: - Prefer Server Components for public data and
SEO. - Use Client Components only for interactive UI, theme controls,
and forms. - Keep database access in server-only modules. - Use Server
Actions or Route Handlers with authorization and Zod validation. - Never
trust client-supplied roles, admin IDs, statuses, or ownership. -
Revalidate public portfolio pages after publish/update. - Use
transactions for multi-record operations. - Paginate admin inboxes. -
Return safe user-facing errors; keep technical details in server logs.

## 12. File and image handling

-   Store uploaded files in configured object storage, not as large
    database blobs.
-   Validate file extension, detected MIME type, and size on the server.
-   Generate safe storage keys; never trust uploaded filenames as paths.
-   Consider malware scanning for documents and resumes.
-   Restrict private attachments and use short-lived signed URLs.
-   Optimize public images and use responsive sizes.
-   Require meaningful alt text.
-   Never present random stock images as real project screenshots.

## 13. Security and privacy

-   HTTPS in production; secure cookies and security headers.
-   Server-side authorization for every admin operation.
-   Rate limiting and anti-spam for login and public forms.
-   Server-side validation, output escaping, and parameterized database
    queries.
-   Content Security Policy and appropriate headers.
-   CSRF protection where required by the chosen auth design.
-   Upload validation and private storage for sensitive files.
-   Collect only necessary personal information.
-   Publish a privacy policy covering purpose, retention, contact, and
    deletion requests.
-   Define retention rules for enquiries, ideas, applications, resumes,
    and attachments.
-   Back up the database and test restoration.
-   Rotate exposed credentials and secrets.
-   Do not claim absolute security; test controls before launch.

## 14. Notifications and status workflows

On form submission: validate → rate-limit/spam-check → save to database
→ generate reference → send configured admin notification → show
confirmation → offer WhatsApp handoff.

If email is unavailable, the form must still save successfully and
appear in the admin dashboard. Do not discard submissions because
notification delivery failed.

Suggested enquiry statuses: New, Contacted, In Discussion, Converted,
Closed.\
Suggested idea statuses: New, Reviewing, Discussion, Accepted,
Declined.\
Suggested application statuses: New, Reviewing, Contacted, Accepted,
Closed.

## 15. Additional feature recommendations

### Priority 1

-   Global portfolio search.
-   FAQ management for common questions.
-   Admin email notifications.
-   SEO controls for project pages.
-   Privacy-conscious analytics.
-   Secure enquiry reference tracking (never expose records by
    predictable IDs).

### Priority 2

-   Knowledge Hub/blog for technical articles and project explainers.
-   Genuine testimonials only, published with permission.
-   Admin-managed announcements and time-bounded offers.
-   Multi-admin roles such as editor/reviewer.
-   Project comparison.
-   Newsletter with explicit opt-in and unsubscribe.

### Future roadmap

-   Customer portal for approved milestones and shared files.
-   Secure project discussion area.
-   Payment integration after scope, invoice, refund, and compliance
    policies are defined.
-   Appointment scheduling.
-   Quotation workflow.
-   Partner/collaborator portal.

Do not build payments or customer accounts solely for appearance. Add
them when the business process is ready.

## 16. Content rules

-   Use clear, professional, student-friendly English.
-   Do not promise guaranteed grades, publication, project approval, or
    employment.
-   Publish client names, logos, screenshots, and source code only with
    permission.
-   Distinguish completed projects, prototypes, demos, and concepts.
-   Do not call a project AI-powered unless AI is genuinely implemented.
-   Do not invent pricing, offers, validity dates, testimonials, awards,
    or project counts.
-   Make unconfirmed business information admin-managed or leave it
    unpublished.

## 17. Testing and acceptance criteria

### Functional

-   All public routes and navigation.
-   Portfolio search, filters, pagination, and detail pages.
-   Admin login/logout, expiry, and protected endpoints.
-   Portfolio CRUD, media, publishing, and archive behavior.
-   Every form: validation, persistence, reference number, and failure
    handling.
-   WhatsApp URL encoding and fallback.
-   Upload validation and access control.
-   Inbox status changes and admin notes.
-   Theme preference persistence across reloads and routes.

### Security

-   Unauthenticated access attempts against every admin route/action.
-   Invalid/expired sessions and login rate limits.
-   XSS input attempts and CSRF scenarios as applicable.
-   Malicious uploads and IDOR attempts.
-   Secret exposure in client bundles/build output.
-   Database backup and restore test.

### Visual/accessibility

-   Small phones, tablets, laptops, and wide desktop.
-   Every page in light and dark mode.
-   Keyboard-only navigation and visible focus.
-   Screen-reader labels and understandable form errors.
-   Contrast checks and reduced-motion behavior.
-   Loading, empty, success, and error states.

**Definition of done:** A feature is complete only when its real backend
workflow, persistence, validation, authorization, error handling,
responsive UI, and theme behavior have been tested---not merely when the
page looks correct.

## 18. Development and launch phases

1.  **Foundation:** Next.js, TypeScript, Tailwind, design tokens,
    PostgreSQL, Prisma, environment validation, authentication
    bootstrap.
2.  **Public site:** Header/footer, home, about, services, contact,
    portfolio reads/details, theme system, SEO.
3.  **Admin:** Protected dashboard, portfolio CRUD, image management,
    enquiries/ideas/requests/applications inboxes, settings, audit log.
4.  **Forms/integrations:** Project enquiry, WhatsApp handoff, portfolio
    request, idea submission, Work With Us, community link, email, spam
    protection.
5.  **Launch:** Migrations, production secrets, storage/email/domain,
    security tests, Lighthouse, real end-to-end submissions, backups,
    credential rotation, approved portfolio content.

## 19. Deployment checklist

-   [ ] `.env.local` is ignored by Git.
-   [ ] `.env.example` contains placeholders only.
-   [ ] No secrets use `NEXT_PUBLIC_`.
-   [ ] Production secrets are stored in the hosting secret manager.
-   [ ] PostgreSQL is provisioned and migrations are applied.
-   [ ] Admin is securely bootstrapped; initial password is rotated.
-   [ ] Object storage permissions are correct.
-   [ ] Email sender/domain is verified if notifications are enabled.
-   [ ] Official WhatsApp group invite URL is configured.
-   [ ] Production URL, canonical URL, and HTTPS are correct.
-   [ ] Security headers, monitoring, and backups are configured.
-   [ ] Every form has been tested with real submissions.
-   [ ] No mock records remain in production.
-   [ ] Public portfolio contains only genuine, approved entries.

## 20. Final implementation instruction

Build a complete, maintainable production application---not a visual
prototype. Prioritize correctness, security, accessibility, responsive
behavior, real database persistence, and excellent visual design.

Where a business detail, project description, price, offer, policy, or
content item has not been supplied, do not invent it. Make it
admin-managed or leave it unpublished until SightLine provides verified
information.

The first release must include the public website, real portfolio
management, secure admin login, project enquiry with WhatsApp handoff,
portfolio requests, idea submissions, Work With Us submissions, WhatsApp
community link, and fully tested light/dark themes. Add roadmap features
only after the core workflows are stable.
