# Submission status

This checklist separates code committed to the repository from features verified against live external services. Do not mark a feature live until credentials are configured and the deployed flow has been tested.

## MVP functionality

- [x] Multi-line manual workload form and local persistence.
- [x] Server-side plain-English OpenAI intake endpoint with strict JSON Schema, size limits, timeout and manual fallback.
- [x] Inferred values are shown for review; the UI blocks calculation until explicit confirmation.
- [x] Deterministic cost engine, sequential savings levers and automated unit tests.
- [ ] Model catalogue prices and task-specific quality tiers fully audited against all current official sources and task benchmarks.
- [x] Supabase schema and server API for reports and private lead storage.
- [x] Resend transactional email integration code.
- [x] Endpoint-scoped per-IP rate limiting and an atomic $5/day UTC AI budget reservation.
- [x] UUID public report pages; public data excludes email and company name.
- [x] Dynamic 1200×630 PNG OG image endpoint and OG/X tags.
- [x] High-savings CTA and honest low-savings messaging; automated price alerts are not yet implemented.
- [ ] Live environment configuration and end-to-end integration tests.
- [ ] Lighthouse mobile scores: performance 85+, accessibility 90+, best practices 90+.
- [ ] Real Vercel production deployment and public URL.

## Required root deliverables

- [x] README.md
- [x] ARCHITECTURE.md
- [ ] BUILD_LOG.md — only work actually performed can be recorded; current GitHub API commits are all dated 2026-12-22.
- [ ] RETRO.md — student-authored reflection; personal experience and self-ratings must be confirmed by the student.
- [x] TESTS.md — 27 current unit tests.
- [x] .github/workflows/ci.yml — lint, TypeScript check, unit tests and build; verify latest run after final commit.
- [ ] PRICING_SOURCES.md — prices are sourced from current official pages but all cache/batch/context interactions still need a final exact per-model audit.
- [ ] MODEL_TIERS.md — broad provisional tiers remain; assignment asks for task-specific benchmark evidence for every placement.
- [x] PROMPTS.md
- [x] GTM.md — proposed experiment plan, not validated channel data.
- [x] UNIT_ECONOMICS.md — hypothetical assumptions, not actual Meterline contracts.
- [ ] CUSTOMER_CONVERSATIONS.md — three real 10–15 minute interviews and direct quotes are required; not fabricated here.
- [x] LANDING_COPY.md — social proof mock is explicitly labelled.
- [x] METRICS.md — proposed instrumentation, not measured performance.
- [ ] Three genuine screenshots and a recorded demo video.
- [ ] Five distinct commit dates across the six-day assignment period. Do not backdate or fabricate history.

## Required external setup

1. Create a Supabase project and run supabase/migrations/202612220001_init.sql.
2. Set the environment variables from .env.example in Vercel Project Settings.
3. Add an OpenAI API key with access to the pinned intake model.
4. Verify a sender domain in Resend, and set RESEND_FROM_EMAIL.
5. Import this public GitHub repository into Vercel, use build command npm run build and output directory dist, then deploy.
6. Test a real AI intake, public report, OG PNG, private lead insert, and transactional email using non-sensitive test data.

## Evidence integrity

No customer conversations, interview quotes, work hours, historical commit dates, screenshots, demo recordings, live deployment, email delivery, or production performance scores are claimed unless they have actually been obtained.
