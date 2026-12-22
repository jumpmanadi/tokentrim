# Tests

Run with Node.js 22.13+ using npm test.

Current unit-test inventory: 20 tests (13 cost-engine tests and 7 intake-parser tests).

## Cost engine — src/engine.test.ts

1. Current cost uses input and output list prices.
2. Cheapest quality recommends the least-cost eligible model.
3. Frontier routing uses only the configured easy-request share.
4. Savings from sequential levers reconcile without double-counting.
5. Cache and batch discounts do not stack when configured not to.
6. A replaced model without cache pricing receives no caching savings.
7. Unknown current model IDs are rejected.
8. Invalid workload values are rejected.
9. Routing candidates must meet the minimum task tier.
10. Invalid model input prices are rejected.
11. Negative cached-token prices are rejected.
12. Invalid batch discounts are rejected.
13. An under-qualified current model is replaced by a quality-eligible model even when that upgrade costs more.

## Intake parser — src/intake.test.ts

1. Valid structured output is accepted and only recognised inferred fields are retained.
2. Non-JSON output is rejected.
3. Unknown model IDs and out-of-range shares are rejected.
4. Provider failures fall back to manual mode.
5. Provider timeouts fall back to manual mode.
6. More than ten workload lines are rejected.
7. Empty workload lists are rejected.

These unit tests do not prove that a production LLM endpoint, database, email provider, rate limiter, or spend cap exists.
