# Submission status

This checklist separates code committed to the repository from features verified against live external services. Do not mark a feature live until credentials are configured and the deployed flow has been tested.

## MVP functionality

- [x] Multi-line manual workload form, add/remove lines, field validation and browser persistence.
- [x] Server-side OpenAI plain-English intake endpoint with strict JSON Schema, 2,000-character input limit and provider timeout.
- [x] Inferred values are shown for review; the UI blocks cost calculation until the user confirms. The review state persists across page reloads.
- [x] Deterministic cost engine with ordered downgrade, routing, caching, batch and committed-capacity levers.
- [ ] Model catalogue/pricing requires final task-by-task benchmark validation. Provider source links and a per-task tier vector are recorded, but published scores and representative prompt-evaluation results have not been gathered for every placement.
- [x] Supabase schema and server API for public-safe reports and private leads.
- [x] Resend transactional email integration code, including safe shared-sender testing to the Resend account inbox without a custom domain.
- [ ] Verified custom sender domain for sending report emails to arbitrary customer addresses.
- [x] Endpoint-scoped hashed-IP rate limits and an atomic $5/day UTC AI budget reservation.
- [x] UUID public report pages; public payload excludes email/company details and displays workload volumes and savings.
- [x] Dynamic 1200×630 PNG OG endpoint and OG/X metadata.
- [x] High-savings contact opt-in and low-savings future-price-alert interest flag. Automated price-change emails are not yet implemented.
- [x] Supabase project provisioned in Mumbai; both database migrations applied; four tables verified with RLS enabled; function grants verified; Supabase security scan reports no findings.
- [ ] Configure `RESEND_FROM_EMAIL=onboarding@resend.dev` and `RESEND_TEST_RECIPIENT` as the Resend account email for temporary tests. SUPABASE_URL, APP_BASE_URL, IP_HASH_SECRET, SUPABASE_SECRET_KEY, OPENAI_API_KEY and RESEND_API_KEY are present in Vercel Production.
- [ ] Run live end-to-end API tests after credentials are added.
- [ ] Lighthouse mobile score verification: performance 85+, accessibility 90+, best practices 90+.
- [x] Vercel project linked to jumpmanadi/tokentrim; production deployment READY at https://tokentrim-tox23veer-7356.vercel.app. Node 22.x and serverless functions in Mumbai (bom1).
- [ ] Verify all server-side API routes against configured external credentials and test the live workflows.

## Required root deliverables

- [x] README.md, with quick start, environment variables and five architectural trade-offs.
- [x] ARCHITECTURE.md.
- [ ] BUILD_LOG.md — one truthful entry per day. Day 1 is recorded from 2026-12-22; remaining days are future placeholders and must be completed after actual work.
- [ ] RETRO.md — a factual draft exists; prompt-breakage example and personal self-ratings still need the student's own verified experience.
- [x] TESTS.md — 39 unit tests (18 cost-engine, 9 intake-parser, 7 report/privacy, 5 email-routing).
- [x] .github/workflows/ci.yml — runs dependency installation, lint, TypeScript check, unit tests and build on every push/PR to main. Check the Actions tab for the status on the current HEAD.
- [ ] PRICING_SOURCES.md — official source URLs, per-model values and pricing interactions are documented; exact API access, model availability, storage fees and price changes still require rechecking before submission.
- [ ] MODEL_TIERS.md — task-specific provider-doc evidence and vectors are documented; the matrix remains provisional until benchmark scores or representative prompt evaluations are collected.
- [x] PROMPTS.md.
- [x] GTM.md — proposed distribution experiment, not validated channel data.
- [x] UNIT_ECONOMICS.md — scenario assumptions, not actual Meterline contracts.
- [ ] CUSTOMER_CONVERSATIONS.md — template exists; three genuine 10–15 minute interviews and direct quotes are required.
- [x] LANDING_COPY.md — social proof concept is explicitly labelled as mocked.
- [x] METRICS.md — proposed instrumentation, not measured product data.
- [ ] Three genuine application screenshots and recorded demo video.
- [ ] At least five distinct commit dates across the six-day assignment window. All commits currently visible in this repository are dated 2026-12-22; do not backdate or fabricate history.

## External setup required

1. Supabase project `tokentrim` is already created (`bdksncllxkxokipzxgcp`, Mumbai). The initial schema and RLS-trigger hardening migrations are already applied. For any fresh project, run the SQL files in `supabase/migrations/` in timestamp order.
2. Add every variable in `.env.example` to Vercel Project Settings → Environment Variables. Keep service-role and provider keys server-side; never put secrets in Git or browser code.
3. Create an OpenAI API key with access to the pinned intake model.
4. Verify a sender domain in Resend and configure `RESEND_FROM_EMAIL`.
5. Vercel project is already linked to GitHub and deployed. Build command is `npm run build`, output directory `dist`, Node.js `22.x`, and function region `bom1`.
6. Add the remaining environment variables and redeploy before testing the server-side APIs.
7. Test one non-sensitive AI intake, confirm the review gate, save a public report, open `/r/<uuid>`, fetch `/api/og/<uuid>`, insert a lead, and verify a Resend email arrives.
8. Run Lighthouse on the actual deployed mobile URL and save three genuine screenshots plus a demo recording.

## Evidence integrity

No customer conversations, interview quotes, unrecorded work hours, historical commit dates, screenshots, demo recordings, live deployment, actual email delivery, or production performance scores are claimed unless they have actually been obtained.
