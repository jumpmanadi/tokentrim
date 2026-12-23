# Deployment guide

This guide assumes the GitHub repository is public and the main branch contains the CI-verified application. A live environment still requires you to create the external accounts and store their secrets. **Do not paste API keys or service-role secrets into a chat, source file, issue, or commit.**

## 1. Create the Supabase project

1. Create a new project in Supabase.
2. Open the project's SQL Editor.
3. For a fresh project, run the SQL migrations in timestamp order: `20261222233422_tokentrim_init.sql`, then `20261222233506_revoke_public_rls_trigger_execute.sql`. The existing TokenTrim project already has both applied.
4. In Project Settings → API, copy the project URL and the Secret API key (starts with sb_secret_). Store them only in Vercel environment variables and a local `.env.local` file for development.
5. Keep RLS enabled. Do not create public policies for the reports or leads tables.

The migration creates the public-safe report table, private lead table, hashed-IP rate-limit buckets, daily AI budget ledger, and atomic RPCs used by the API.

## 2. Create provider credentials

- OpenAI: create an API key with access to the pinned `gpt-6-luna` Responses API model.
- Resend: create an API key with Sending access. A custom domain is not required for initial testing: use `onboarding@resend.dev` and send only to the email address associated with the Resend account. Verify a custom domain later to send to customers.
- Generate a random `IP_HASH_SECRET` with at least 32 characters.

Never use a `NEXT_PUBLIC_` prefix for these values.

## 3. Vercel project (already deployed)

The GitHub-linked project is already created and has a READY production deployment:

- Production URL: `https://tokentrim-tox23veer-7356.vercel.app`
- Repository: `jumpmanadi/tokentrim`, branch `main`
- Build command: `npm run build`
- Output directory: `dist`
- Node.js: `22.x`
- Serverless function region: `bom1` (Mumbai)

Open Vercel Project → Settings → Environment Variables and add the four remaining values below for Production and Preview. The project already has `SUPABASE_URL`, `APP_BASE_URL`, and `IP_HASH_SECRET`.

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Already configured: `https://bdksncllxkxokipzxgcp.supabase.co` |
| `SUPABASE_SECRET_KEY` | Supabase Secret API key (starts with sb_secret_) |
| `OPENAI_API_KEY` | Server-side OpenAI API key |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM_EMAIL` | `onboarding@resend.dev` for no-domain testing; otherwise a sender on your verified domain |
| `RESEND_TEST_RECIPIENT` | The exact email address associated with your Resend account; only used for `onboarding@resend.dev`. |
| `APP_BASE_URL` | Already configured: `https://tokentrim-tox23veer-7356.vercel.app` |
| `IP_HASH_SECRET` | Already configured as a Vercel sensitive variable |

Do not send secrets in ChatGPT or commit them to GitHub. Redeploy after adding the remaining variables.

## 4. Verify the live application

Use test data only; do not enter customer prompts, secrets, or personal data.

1. Load the home page and check that the manual form works without AI.
2. Describe a small workload through the AI intake. Confirm that fields marked “AI inferred” are visible and that the result page does not calculate until you click the review confirmation.
3. Reload while the review is pending and verify that the pending state is preserved.
4. Confirm the fields, run the analysis, and check that monthly costs, annualised savings and lever contributions are visible.
5. Save a report with a test email. Confirm the private lead row is stored and the page returns a UUID report URL.
6. Open the `/r/<uuid>` URL in a private/incognito browser. Confirm the report is visible but the email and company name are absent.
7. Open `/api/og/<uuid>` and confirm the response is a 1200×630 PNG. Use a social preview debugger to check OG and X/Twitter metadata.
8. With `onboarding@resend.dev`, check the Resend account owner's inbox (not the visitor's submitted address) for the test receipt. The visitor's lead email remains stored privately in Supabase.
9. Inspect Vercel function logs for unexpected 4xx/5xx errors. Do not intentionally exhaust the $5 daily AI budget in production; the SQL budget ledger can be inspected safely in Supabase.
10. Run Lighthouse on the deployed mobile URL and save the actual report.

## 5. Evidence for Credex

After the deployed build has passed the checks above, capture three real screenshots (workload intake, results/lever breakdown, and shareable report) and record a short demo walkthrough. Add the actual screenshot files and real video URL to README.md. Do not use mockups or screenshots of a different build as deployment evidence.

The repository also needs three genuine customer conversations and the remaining truthful daily build-log entries. Those require real participant conversations and work on the corresponding dates; this guide cannot generate that evidence.
