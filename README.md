# TokenTrim — LLM Cost Optimizer

TokenTrim is a browser-based prototype that estimates monthly LLM API spend across multiple workload lines. It compares token costs and models sequential optimisation opportunities such as model downgrade, routing, prompt caching, batch processing, and an illustrative committed-capacity discount.

> **Prototype status:** This repository is an engineering starting point, not a complete submission. The current app is static and does not yet include live LLM-powered intake, backend lead storage, transactional email, shareable public reports, or dynamically generated Open Graph images. The model catalogue and benchmark tiers must be audited against provider documentation before presenting estimates as current production pricing.

## Quick start

Requirements: Node.js 22.13+.

```bash
npm install
npm test
npm run build
npm start
```

Open http://localhost:3000.

## Current functionality

- Multiple workload lines with browser-local persistence.
- Manual model, request-volume, token, task, quality, cache-prefix, and batch-share inputs.
- Deterministic cost calculations and ordered savings levers.
- A model comparison shortlist.
- Plain-English intake parsing/validation primitives with a manual fallback path.

## Cost assumptions

The engine currently uses documented constants for cache-hit rate, routing share, and committed-capacity discount. These are illustrative assumptions and must be disclosed in the interface. Do not interpret the 20% committed-capacity reduction as an actual Meterline offer.

## Decisions

1. **Deterministic arithmetic:** cost calculations and model selection are ordinary code, not LLM output.
2. **Manual fallback:** invalid or unavailable AI extraction must never prevent manual calculation.
3. **Local persistence:** local browser storage keeps this prototype login-free; cross-device saved reports require a backend.
4. **Visible assumptions:** cache hit rate, routing share, and capacity discount are explicit constants.
5. **Static-first prototype:** keeps initial deployment simple; server features are required for the complete brief.

## Environment variables

None are needed for the current static prototype. Never place API keys in frontend code. Any future LLM integration must run on a server/serverless endpoint with input limits, per-IP rate limits, and a hard daily spend cap.

## Assignment completion checklist

See [SUBMISSION_GAPS.md](SUBMISSION_GAPS.md) for features and evidence that remain before this can be called a complete submission.

## Documentation

- [Architecture](ARCHITECTURE.md)
- [Tests](TESTS.md)
- [Pricing sources](PRICING_SOURCES.md)
- [Model tiers](MODEL_TIERS.md)
- [Prompts](PROMPTS.md)
- [Submission gaps](SUBMISSION_GAPS.md)

## Screenshots and demo

Add at least three genuine application screenshots and a recorded demo URL before submission. Do not add fabricated evidence.
