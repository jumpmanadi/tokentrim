# Architecture

## Implemented flow

```mermaid
flowchart TD
  Visitor[Visitor] --> Form[Manual workload form]
  Visitor --> Intake[Plain-English workload description]
  Intake --> APIIntake[POST /api/intake]
  APIIntake --> Limits[Per-IP rate limit + $5/day budget reservation]
  Limits --> LLM[OpenAI structured-output request]
  LLM --> Validate[Server schema and range validation]
  Form --> Review[Review/edit all workload fields]
  Validate --> Review
  Review --> Confirm[Explicit user confirmation]
  Confirm --> Engine[Deterministic TypeScript cost engine]
  Engine --> Results[Cost, model options, savings levers]
  Results --> Save[POST /api/reports]
  Save --> Reports[(Supabase reports table)]
  Results --> Lead[POST /api/lead]
  Lead --> Leads[(Private Supabase leads table)]
  Lead --> Email[Resend transactional email]
  Reports --> Public[UUID public report HTML]
  Public --> OG[Dynamic 1200x630 PNG + OG/X metadata]
```

The diagram describes committed code paths. External services still require credentials and a one-time database migration before live integration tests can be performed.

## Stack and rationale

- TypeScript models the workload and cost domain. The cost engine is deterministic and independently unit tested.
- Semantic HTML and CSS keep the interface lightweight and keyboard-accessible.
- Node.js 22.13+ strips TypeScript types for the static browser build and runs unit tests.
- Vercel Functions expose the server routes in the api directory.
- Supabase Postgres stores the minimum data needed. Public reports contain only model IDs, workload volumes, task labels and savings; email/company details are stored in a separate private leads table.
- OpenAI is used only for unstructured-to-structured intake. It is not used for price calculations or recommendations.
- Resend delivers the report URL if configured.

## Data flow

1. A visitor describes a workload or enters it manually.
2. /api/intake rejects empty or oversized input, applies a per-IP limit and reserves a worst-case request allowance against the daily cap.
3. The server calls the pinned low-cost OpenAI model with a strict JSON Schema. It validates model IDs, task, quality, numeric ranges and field shares.
4. The browser marks inferred values and blocks cost calculation until the visitor explicitly confirms the extracted fields.
5. The cost engine computes current spend and applies downgrade, routing, cache and batch levers in order. A hypothetical 20% capacity discount is applied last.
6. Results appear before the user is asked for an email.
7. /api/reports stores a PII-stripped public payload and returns a UUID report URL. /api/lead separately stores private lead details and sends the report link using Resend.
8. /r/:id serves an HTML report with OG and X/Twitter metadata. /api/og/:id renders a 1200×630 PNG card.

## Security boundaries

- OpenAI, Supabase service-role, Resend and IP hashing secrets are server-only environment variables.
- Request bodies have strict size limits; AI descriptions are limited to 2,000 characters.
- Rate limits use hashed IPs and distinct endpoint scopes. Raw IP addresses are not persisted.
- Every AI request reserves $0.01 with an atomic Postgres function; the UTC daily total cannot exceed $5. A rejected or failed provider call is not refunded, so the cap fails closed.
- Database tables have RLS enabled and no public anon/authenticated policies. Only the service-role key can access them.
- Public report payloads are allow-listed and cannot include user email or company name.
- The email form is requested only after results are displayed.

## Cost and accuracy boundaries

The AI output is only a proposed workload extraction. The user reviews inferred values before cost calculation. The deterministic engine checks ranges and eligible model quality tiers. The current tier mapping is a broad provisional tier, not a task-specific benchmark system. Provider-specific cache storage fees, TTLs, batch interaction, context surcharges and regional prices are not modelled in full. See PRICING_SOURCES.md and MODEL_TIERS.md.

## Scaling toward 10,000 reports/day

Use stateless function instances, Postgres connection pooling, indexed report IDs, background email jobs, CDN caching of report HTML/OG images, idempotent lead writes, email abuse controls, and structured observability. Replace the single daily cap reservation with a budget service that records provider-request IDs and actual billed usage while preserving an atomic hard limit. Load-test public reads and report writes independently.
