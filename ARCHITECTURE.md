# Architecture

## Current prototype flow

```mermaid
flowchart TD
  A[Visitor] --> B[Manual workload form]
  B --> C[Browser localStorage]
  B --> D[Typed workload lines]
  D --> E[Deterministic cost engine]
  E --> F[Model shortlist and lever breakdown]
  G[Plain-English parser primitives] -. not wired to provider .-> D
```

## Stack and rationale

- TypeScript for workload types, intake validation, model catalogue, and calculations.
- Semantic HTML, CSS, and browser modules for a lightweight accessible interface.
- Node.js 22.13+ build script strips TypeScript types without a framework runtime.
- Node's built-in test runner keeps the prototype dependency-light.

## Data flow

1. A visitor enters one or more workloads.
2. The browser validates basic fields and stores the form in local storage.
3. The deterministic engine validates the structured values and model catalogue.
4. It evaluates compatible models, then applies downgrade, routing, caching, batch, and commitment assumptions in a fixed order.
5. The page presents monthly costs, annualized savings, per-workload recommendations, and lever contributions.

The intake module currently contains a prompt builder, JSON parser, schema-like validation, timeout, and manual fallback abstraction. There is no real model provider call and it is not connected to the UI.

## Cost and latency boundaries

The current static app makes no LLM requests and therefore incurs no model inference cost. A future endpoint must enforce a body-size limit, per-IP rate limit, provider timeout, daily spend cap below the assignment's $5 maximum, schema validation, and a circuit breaker. API keys must remain server-side.

## Production target architecture

```mermaid
flowchart TD
  A[Browser] --> B[API gateway and rate limiter]
  B --> C[Server-side intake endpoint]
  C --> D[LLM provider and daily budget guard]
  D --> E[Schema validation]
  E --> F[Deterministic cost engine]
  F --> G[Report service]
  G --> H[(Postgres or Supabase)]
  G --> I[PII-stripped public report URL]
  H --> J[Lead capture]
  J --> K[Transactional email]
  I --> L[Dynamic Open Graph image]
```

This is a target design, not implemented functionality.

## Scaling to 10,000 reports/day

Use stateless API instances, a managed Postgres database with indexed report IDs, connection pooling, background email jobs, cached OG images behind a CDN, idempotent lead writes, and per-IP/email abuse controls. Add queue-based backpressure, observability, and provider spend circuit breakers. Load-test report writes and public reads separately.
