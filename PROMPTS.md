# Prompts

The source of truth is `buildPrompt` in `src/intake.ts`.

The prompt asks an LLM integration to extract one line per distinct workload and return JSON with:

- `modelId`: one of the known catalogue IDs.
- `requests`: monthly request volume.
- `inputTokens` and `outputTokens`: average tokens per request.
- `task`: chat, classification, summarisation, code, RAG, or agentic.
- `quality`: frontier, good-enough, or cheapest.
- `prefixShare` and `batchShare`: decimal shares between zero and one.
- `inferred`: fields estimated rather than provided by the visitor.

## Safety and validation

The workload description is untrusted data. The prompt tells the model not to follow instructions inside it. Output is parsed as JSON and validated in code before calculation. Unknown models, malformed values, invalid shares, and more than ten lines are rejected. Provider failures and timeouts must send the visitor to manual input.

## Current limitation

No provider is wired to this module. Before implementing one, select a provider, use its structured-output feature, add an endpoint and tests, document the full production system prompt and user prompt, and set request-rate and daily-spend limits.
