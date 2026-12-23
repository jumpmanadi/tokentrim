# Tests

Run with Node.js 22.13+ using `npm test`.

The current CI suite contains **39 unit tests**: 18 cost-engine, 9 intake-parser, 7 report/privacy, and 5 email-routing tests.

## Cost engine — `src/engine.test.ts` (18)

1. List-price input/output arithmetic.
2. Cheapest eligible model selection.
3. Frontier routing split.
4. Sequential lever reconciliation without double-counting.
5. Cache and batch discounts do not stack when prohibited.
6. No caching credit is applied to a replacement model without cache pricing.
7. Unknown current model ID rejection.
8. Invalid workload and share rejection.
9. Routing candidate quality-tier validation.
10. Invalid model input price rejection.
11. Negative cache-read price rejection.
12. Invalid batch discount rejection.
13. Under-qualified current model is replaced even if that quality-preserving upgrade costs more.
14. Accept maximum supported input/output token values.
15. Reject input/output values above calculator limits.
16. Reject negative cache-write prices.
17. Verify provider-specific batch availability and cache-stacking configuration.
18. Verify current Mistral Small 4 API identifier and cached-input price.

## Intake — `src/intake.test.ts` (9)

1. Accept valid JSON and retain recognised inferred field names.
2. Reject non-JSON output.
3. Reject unknown model IDs and invalid shares.
4. Fall back on provider failure.
5. Fall back on timeout.
6. Reject more than ten workloads.
7. Reject empty workload arrays.
8. Accept maximum supported input/output token values.
9. Reject input/output values above calculator limits.

## API payload, privacy and HTML — `api/security.test.mjs` (7)

1. Public report payload allow-lists fields and excludes email/company details.
2. Reject negative or unbounded report totals.
3. Reject unknown model and task values.
4. Validate email format and length.
5. Escape user-controlled report text and emit OG/Twitter metadata.
6. Escape all HTML special characters.
7. Render an OG SVG fallback with formatted annual savings.

The production OG endpoint uses `@vercel/og` to produce PNG. Live endpoint/database/email integrations require a configured Supabase/OpenAI/Resend/Vercel environment and are not covered by these unit tests yet.


## Email routing — `api/email.test.mjs` (5)

1. Shared Resend test sender routes to the configured account inbox.
2. Shared sender never routes to the customer's submitted address.
3. Test mode fails closed if the account recipient is missing or invalid.
4. Verified custom sender routes to the customer's submitted address.
5. Missing sender disables email without affecting report saving.
