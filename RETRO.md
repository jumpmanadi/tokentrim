# Retrospective

> **Student review required:** This draft records only the work visible in the repository and this development session. Edit it to reflect your own experience and only submit personal statements you can stand behind. The prompt-evolution test and self-ratings below are intentionally left for you to complete.

## 1. The hardest bug and how it was found

One concrete failure occurred after the public-report validator was strengthened to require workload volume fields such as monthly requests and average input/output token counts. The security test fixtures still used the older, smaller payload shape. GitHub Actions caught the mismatch: three of the report/privacy tests failed with “Invalid workload line data”, while the cost-engine and intake tests passed. The useful clue was the stack trace pointing to the new allow-list validation in the report payload helper, not to the cost engine or the Supabase API. I updated the fixture to include the newly required workload fields and reran the workflow. The next workflow completed successfully. This was a test-contract bug rather than an end-user production bug, but it highlighted that a privacy-safe report schema must be kept consistent across the browser payload, server validator, report renderer and tests. A follow-up improvement was to keep the test focused on the public/private boundary and verify that email and company fields are removed.

## 2. A decision reversed during the week

The first uploaded version was a static browser prototype. Keeping the first release static would have made local preview easy, but it could not satisfy the assignment's requirements for server-side AI calls, persistent leads, transactional email, public report URLs, rate limiting or a hard model-spend cap. The implementation therefore moved to a small serverless architecture: Vercel Functions for API endpoints, Supabase for reports/leads and atomic rate-limit/budget functions, OpenAI for structured intake, and Resend for delivery. This adds environment and deployment setup, but it makes the security boundaries explicit. The browser never receives the OpenAI or Supabase service-role keys. The public report stores only the data needed to display the analysis; the email and company information live in a separate table. The trade-off is that the app now needs a configured Vercel/Supabase/Resend environment before the integrated path can be tested end to end.

## 3. How the intake prompt evolved

**Student completion required:** The current server prompt is in api/_lib/intake.mjs. The code now instructs the model to treat the workload description as untrusted text, emit only strict JSON Schema output, split distinct workloads, normalize daily/weekly request volumes to a 30-day month, and mark estimated fields as inferred. The parser then validates model IDs, numeric ranges, tasks, quality requirements and shares. The frontend blocks calculation until a person confirms the extracted fields. However, the development record does not yet contain a real prompt input that broke an earlier prompt version or an observed before/after fix. Run at least three permissioned prompt tests, including ambiguous workload counts, multiple workload lines and prompt injection. Paste one anonymised failing input, explain exactly what the earlier prompt produced, and document the actual prompt/schema change that fixed it. Do not invent a failed test or a result that was not observed.

## 4. Use of AI coding tools

This repository was developed with substantial ChatGPT assistance. The assistant helped inspect the assignment and project archive, scaffold and update code through the connected GitHub account, draft documentation, and inspect GitHub Actions results. AI-generated code was not treated as automatically correct: the model catalogue and quality tiers were kept explicitly provisional; the public report test failure was inspected in the CI log; and the fixture was corrected after comparing it with the server validator. The deterministic cost engine was kept outside the LLM call so an AI response cannot directly invent a savings figure. Before submission, the student should edit this section to name every AI coding tool actually used, describe a specific suggestion that was rejected or corrected, and verify all provider prices and model IDs against official sources. Never claim a tool, test, or review that did not happen.

## 5. Self-rating

**Student completion required:** Enter your own 1–10 ratings and one sentence of evidence for each. Do not use a rating merely because a feature exists in the repository.

- Discipline: [your rating]/10 — [your truthful reasoning].
- Code quality: [your rating]/10 — [your truthful reasoning].
- Design sense: [your rating]/10 — [your truthful reasoning].
- Problem-solving: [your rating]/10 — [your truthful reasoning].
- Product thinking: [your rating]/10 — [your truthful reasoning].
