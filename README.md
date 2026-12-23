# TokenTrim — LLM Cost Optimizer

TokenTrim is a multi-workload LLM cost estimator. Engineers enter model, request and token volumes, task type, quality requirements, repeated-prefix share, and batch-eligible traffic. The deterministic engine estimates spend and sequential savings from model selection, routing, caching, batch processing, and the assignment's illustrative 20% committed-capacity discount.

## Current implementation

- Responsive workload calculator with browser persistence and add/remove workload lines.
- Plain-English intake through a server-side OpenAI Responses API call using strict JSON Schema output. Extracted fields are marked as inferred and must be reviewed and confirmed before cost calculation.
- Deterministic TypeScript cost engine; LLM output never calculates cost.
- 39 unit tests covering cost arithmetic, lever reconciliation, model quality constraints, token limits, intake validation, report privacy, HTML rendering, and safe Resend test-mode routing.
- Supabase-backed public reports and private leads, endpoint-scoped per-IP rate limits, and a server-side daily AI budget reservation capped at $5.
- Resend email delivery with a no-domain test mode: `onboarding@resend.dev` routes test receipts only to the Resend account inbox; a verified custom sender domain is required for customer emails.
- UUID public report pages with Open Graph/Twitter metadata and a dynamically generated 1200×630 PNG.
- Vercel Functions and static frontend deployment configuration.

> **Deployment status:** TokenTrim is deployed on Vercel and linked to this GitHub repository. The production deployment is READY at [tokentrim-tox23veer-7356.vercel.app](https://tokentrim-tox23veer-7356.vercel.app), with Node 22.x and Mumbai (`bom1`) serverless functions. The Supabase project and schema are provisioned in Mumbai; RLS is enabled on all four tables and its security scan reports no findings. Vercel already has `SUPABASE_URL`, `APP_BASE_URL`, and `IP_HASH_SECRET`. The server-side credentials `SUPABASE_SECRET_KEY`, `OPENAI_API_KEY`, and `RESEND_API_KEY` are present in Vercel Production. Resend's shared testing sender and account-inbox routing are being configured; customer email delivery requires a verified custom sender domain. Live end-to-end testing remains to be completed. The model catalogue and quality tiers remain provisional; customer interviews, a truthful multi-day build log, screenshots and demo must come from real work. The model catalogue and quality tiers are provisional estimates, not a benchmark-backed guarantee. Actual customer interviews, historic six-day build log, screenshots, and demo must come from real work.

## Stack

- TypeScript, semantic HTML and CSS.
- Node.js 22.13+ build and test runtime.
- Vercel Functions for API routes.
- Supabase Postgres with row-level security and server-side service-role access.
- OpenAI Responses API for structured intake.
- Resend for transactional email.

## Local setup

1. Install Node.js 22.13 or later.
2. Run npm install.
3. Create .env.local from .env.example and fill in the credentials from your own projects. Keep it out of Git.
4. Run the two SQL migrations in timestamp order from supabase/migrations/: 20261222233422_tokentrim_init.sql, then 20261222233506_revoke_public_rls_trigger_execute.sql. The current TokenTrim project already has both applied.
5. Start the Vercel local function emulator with npm run dev.
6. Open the local URL printed by Vercel CLI.

The npm start script is a static-only preview server; it does not emulate the API functions. Use npm run dev to test the integrated app and endpoints.

## Environment variables

See .env.example:

| Variable | Purpose |
|---|---|
| SUPABASE_URL | Supabase project URL |
| SUPABASE_SECRET_KEY | Current Supabase Secret API key (sb_secret_...); server-only, never expose to browser |
| OPENAI_API_KEY | Server-only key for plain-English intake |
| RESEND_API_KEY | Server-only key for transactional email |
| RESEND_FROM_EMAIL | Use `onboarding@resend.dev` for account-inbox testing; use a verified-domain sender for customer delivery |
| RESEND_TEST_RECIPIENT | Email address associated with the Resend account, required only with the shared testing sender |
| APP_BASE_URL | Canonical deployed origin, for example https://your-app.vercel.app |
| IP_HASH_SECRET | Random secret (32+ characters) for irreversible IP hashing |

The AI intake model is pinned in api/_lib/intake.mjs to gpt-6-luna; the API caps input at 2,000 characters, output at 1,600 tokens, rate limits intake per IP to 12/hour, and reserves $0.01 per request against a strict $5/day UTC database budget. Failed calls remain reserved to fail closed.

## Database

Run the SQL migration once in Supabase. It creates:
- reports — public-safe report payload only.
- leads — private email, company, role, spend band and explicit follow-up preferences.
- rate_limit_buckets — hashed per-IP endpoint limits.
- llm_daily_budget — atomic daily cost reservations.
- Security-definer RPCs for atomic rate-limit checks and budget reservations.

RLS is enabled; no anon/authenticated access policies are created. The service-role key must remain server-side. Do not change these policies to public access.

## Vercel deployment

The GitHub-linked Vercel project is already deployed. See [DEPLOYMENT.md](DEPLOYMENT.md) for remaining environment setup and end-to-end verification.

- Production URL: https://tokentrim-tox23veer-7356.vercel.app
- Git provider/repository: GitHub · jumpmanadi/tokentrim
- Production branch: main
- Build command: npm run build
- Output directory: dist
- Node.js: 22.x
- Serverless function region: bom1 (Mumbai)

Before the API is operational, add the remaining server-only Supabase, OpenAI and Resend environment variables in Vercel and redeploy.

## Commands

- npm install
- npm test
- npm run lint
- npm run typecheck
- npm run build
- npm run dev

## Cost and quality assumptions

All prices are intended to be USD per one million tokens. The Google Gemini 3.8 Flash base rates update automatically in the model catalogue on 2027-01-01, and Gemini 4 Carbon cache-write pricing updates on 2027-01-12, based on the official published schedule. Exact model rates, context tiers, cache TTL and write costs, batch availability, reasoning-token treatment and regional surcharges change over time. The catalogue is documented in PRICING_SOURCES.md; task-specific quality evidence is incomplete and documented in MODEL_TIERS.md. Test recommendations against your own prompts before changing production routing.

The calculator currently caps each workload at 100,000 input tokens and 16,000 output tokens per request to avoid applying base rates outside common long-context/output pricing tiers. Models may have different context and output ceilings; this is a conservative product limit, not a provider maximum. The 20% committed-capacity discount and 30% easy-traffic routing share are assignment assumptions, not a quote or offer from the fictional Meterline company. Cache-hit and savings figures are estimates.

## Required assignment evidence still to supply

See SUBMISSION_GAPS.md. Three real customer conversations and quotes, six truthful dated build-log entries matching Git history, a student-authored retrospective, real screenshots, a demo recording, and a live deployment cannot be fabricated by code changes. Keep these genuine.
