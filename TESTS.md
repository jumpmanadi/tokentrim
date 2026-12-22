# Tests

Run with `npm test` using Node.js 22.13+.

| Test file | Coverage |
|---|---|
| `src/engine.test.ts` | List-price arithmetic, downgrade eligibility, frontier routing |
| `src/engine.test.ts` | Sequential savings reconciliation and cache/batch non-stacking |
| `src/engine.test.ts` | Missing model, invalid workload, invalid price, cache price and batch discount |
| `src/intake.test.ts` | Structured JSON parsing and inferred-field filtering |
| `src/intake.test.ts` | Invalid JSON, model IDs, shares and workload counts |
| `src/intake.test.ts` | Provider failure and timeout fallback |

These are unit tests for the prototype's parser and cost engine. They do not prove that a production LLM endpoint, database, email provider, rate limiter, or spend cap exists.
