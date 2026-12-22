# TokenTrim — LLM Cost Optimizer

TokenTrim is a multi-workload LLM cost estimator. Engineers enter model, request and token volumes, task type, quality requirements, repeated-prefix share, and batch-eligible traffic. The deterministic engine estimates spend and sequential savings from model selection, routing, caching, batch processing, and the assignment's illustrative 20% committed-capacity discount.

## Current implementation

- Responsive workload calculator with browser persistence and add/remove workload lines.
- Plain-English intake through a server-side OpenAI Responses API call using strict JSON Schema output. Extracted fields are marked as inferred and must be reviewed and confirmed before cost calculation.
- Deterministic TypeScript cost engine; LLM output never calculates cost.
- 34 unit tests covering cost arithmetic, lever reconciliation, model quality constraints, token limits, intake validation, report privacy, and HTML rendering.
- Supabase-backed public reports and private leads, endpoint-scoped per-IP rate limits, and a server-side daily AI budget reservation capped at $5.
- Resend email delivery when configured.
- UUID public report pages with Open Graph/Twitter metadata and a dynamically generated 1200×630 PNG.
- Vercel Functions and static frontend deployment configuration.

> **Honest status:** The TokenTrim Supabase project has been created in Mumbai, the database migrations have been applied, all four tables have RLS enabled, and the security scan currently reports no findings. The server-side flows still require OpenAI, Resend and Vercel credentials and a live deployment before they can be end-to-end tested. The model catalogue and quality tiers are provisional estimates, not a benchmark-backed guarantee. Actual customer interviews, historic six-day build log, screenshots, and demo must come from real work.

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
| SUPABASE_SERVICE_ROLE_KEY | Server-only service role key; never expose to browser |
| OPENAI_API_KEY | Server-only key for plain-English intake |
| RESEND_API_KEY | Server-only key for transactional email |
| RESEND_FROM_EMAIL | Sender address on a verified Resend domain |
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

For a step-by-step checklist, see [DEPLOYMENT.md](DEPLOYMENT.md).

1. Push this repository to GitHub and import jumpmanadi/tokentrim into Vercel.
2. Select the Other framework preset; keep build command npm run build and output directory dist.
3. Add every variable from .env.example to Vercel Project → Settings → Environment Variables for Production and Preview as appropriate.
4. Verify the sender domain in Resend and use that exact sender in RESEND_FROM_EMAIL.
5. Run the Supabase migration before testing the API.
6. Deploy, then test the home page, AI intake, report save, a UUID report URL, the API OG image, and an email receipt with test data.
7. Capture three genuine screenshots and record a real walkthrough after the live environment works.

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
