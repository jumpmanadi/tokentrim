# Retrospective

> **Student verification required before submission.** This draft records development and CI events visible in the TokenTrim repository during 2026-12-22. It was prepared with ChatGPT assistance. Edit it in your own words, confirm that each statement reflects your experience, and fill the clearly marked sections. Do not submit unfinished placeholders.

## 1. The hardest bug and how it was found

One concrete failure happened after the public-report validator was strengthened to require workload volume fields: monthly requests and average input/output tokens. The security test fixtures still used the older, smaller report-payload shape. GitHub Actions caught the mismatch: several report/privacy tests failed with an “Invalid workload line data” error, while the other test groups passed. The useful clue was the stack trace pointing to the new allow-list validation in the report payload helper, not to the cost engine or Supabase API. I compared the validator's required fields with the fixture and found that the test report omitted the newly required volume fields. I updated the fixture to include request count and token counts, then reran CI. The follow-up workflow completed successfully.

This was a test-contract bug rather than a production user bug, but it showed that a privacy-safe report schema has to stay consistent across the browser payload, server validator, public report renderer and test suite. I also added coverage for invalid model/task values, total bounds and removal of email/company details from the public report. Before submission, I should verify the same contract with a live Supabase test report rather than relying only on unit tests.

## 2. A decision reversed during the week

The first project snapshot was a static browser prototype. Keeping it static would have made preview and hosting straightforward, but it could not satisfy the assignment's requirements for a server-side LLM call, persistent leads, transactional email, public report URLs, per-IP abuse protection or a hard daily AI-spend cap. The architecture therefore moved to a small serverless design: Vercel Functions for API endpoints, Supabase for private leads and public-safe reports, OpenAI for structured intake, and Resend for delivery.

This added deployment and environment setup, but it created clear security boundaries. The browser never receives the OpenAI API key or Supabase service-role key. Public report data is stored separately from email, company name and role. An atomic database function reserves budget before an AI call, and inferred fields require explicit human confirmation before the deterministic cost engine runs. The trade-off is that a working repository does not automatically mean a working live service: the external projects, keys and migration still need to be configured and tested. That separation is now documented in the README and submission checklist.

## 3. How the intake prompt evolved

**Student completion required — do not invent a failure example.** The current server prompt is in `api/_lib/intake.mjs`. It instructs the model to treat the workload description as untrusted data, return strict JSON Schema output, split distinct workloads, convert daily/weekly request volume to a 30-day month, and mark every estimated field as inferred. The server then validates model IDs, token bounds, tasks, quality requirements and shares. The frontend highlights inferred fields and blocks calculation until the user confirms them.

The repository does not yet contain a verified before/after prompt experiment. To complete this answer, run and record at least three real test descriptions against the configured endpoint: (1) one description containing two independent workloads, (2) a description with ambiguous daily versus monthly volume and missing token counts, and (3) a prompt-injection attempt embedded in a workload description. Record one anonymised input that broke the first prompt version, show the incorrect structured output or validation failure, and explain the exact prompt/schema change that fixed it. Only describe a result after you have actually run it.

## 4. How AI coding tools were used

ChatGPT was used as an AI coding assistant during this repository's development. It helped inspect the assignment and starter archive, draft TypeScript and serverless modules, update the connected GitHub repository, write tests and documentation, and inspect GitHub Actions failures. AI-generated code was treated as a first draft rather than proof that an implementation was correct. I did not trust generated model names, price modifiers or benchmark placement without checking official provider documentation. I also kept pricing arithmetic, model eligibility and recommendations in deterministic code rather than asking the LLM to calculate savings.

One concrete correction was provider-specific cache/batch treatment. The initial catalogue treated more providers as if their cache and batch discounts could always be combined. Checking the official provider documentation showed that Groq explicitly does not stack its batch discount with prompt caching, Anthropic supports caching in Message Batches, and Google publishes batch cached-token rates. The model configuration was changed to use documented stacking only and to take a conservative non-stacking path elsewhere. The student should edit this section to include any other AI tools actually used and to confirm that this description accurately represents their own process.

## 5. Self-rating

**Student completion required:** Enter your own 1–10 ratings and one evidence-based sentence for each. Do not use a rating simply because a feature exists in the repository.

- Discipline: [your rating]/10 — [your truthful reasoning and evidence].
- Code quality: [your rating]/10 — [your truthful reasoning and evidence].
- Design sense: [your rating]/10 — [your truthful reasoning and evidence].
- Problem-solving: [your rating]/10 — [your truthful reasoning and evidence].
- Product thinking: [your rating]/10 — [your truthful reasoning and evidence].
