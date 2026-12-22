# Model tiers

## Important limitation

The current catalogue assigns one composite tier per model and reuses it across chat, classification, extraction, summarisation, code generation, RAG/Q&A, and agentic work. This is a prototype simplification, not a defensible final quality recommendation. The assignment requires evidence for every placement and asks for quality tiers by task type.

The current tier map is therefore **provisional**. Before submission, replace it with task-specific placements supported by current public benchmarks and provider documentation. Where no comparable benchmark exists, state the judgement call and recommend prompt-level evaluations.

## Current rule

- Tier 3 (frontier): composite score 50 or higher.
- Tier 2 (good enough): 30–49.
- Tier 1 (cheapest that works): below 30, or no score located.

The cut-offs are prototype choices, not industry standards.

## Required next validation

1. Confirm the exact API model ID and version for every provider.
2. Record benchmark name, version, date, score, and URL for each model.
3. Use task-relevant evidence rather than one general intelligence score.
4. Include inference effort, latency, context length, reliability, and cost trade-offs.
5. Re-run a small evaluation set representative of each task before recommending a migration.

Do not treat the labels in `src/models.ts` as a guarantee that two models are interchangeable.
