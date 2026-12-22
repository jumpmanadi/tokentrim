# Model tiers

## Important limitation

The current implementation assigns one broad tier to each model and repeats it across chat, classification/extraction, summarisation, code generation, RAG/Q&A, and agentic workloads. This is a prototype convenience, **not the task-specific evidence required by the assignment**.

The tiers below are provisional heuristics, not a guarantee that one model matches another. Before submission, replace these with per-task placements backed by current public benchmarks, provider documentation, and representative prompt evaluations.

## Current provisional tiers

| Provider | Flagship / stronger option | Mid-tier | Smaller / lower-cost option |
|---|---|---|---|
| OpenAI | GPT-6.3 Astra (Tier 3) | GPT-6.1 Terra (Tier 2) | GPT-6 Luna (Tier 1); GPT-6.2 Sol is also included as a strong general option |
| Anthropic | Claude Fable 5.2 / Opus 5.6 (Tier 3) | Claude Sonnet 5.6 (Tier 3) | Claude Haiku 5.5 (Tier 2) |
| Google Gemini | Gemini 4 Carbon (Tier 3) | Gemini 3.8 Flash (Tier 2) | Gemini 3.5 Flash-Lite (Tier 1) |
| Mistral | Mistral Large 4 (Tier 3) | Mistral 5 Flash (Tier 2) | Mistral Small 4 / Mistral 5 Nano (Tier 1) |
| DeepSeek | DeepSeek V4 Pro (Tier 3) | DeepSeek Flash (Tier 2) | Not currently listed as a distinct third API model |
| Groq hosted open-weight | GPT-OSS 120B (Tier 3) | Qwen 3.8 27B (Tier 2, preview) | GPT-OSS 20B (Tier 1) |

## Evidence and judgment

Provider model pages and performance resources are linked from PRICING_SOURCES.md. The above tier numbers are provisional engineering choices until an auditable benchmark dataset is added. A model's provider label, parameter count, or price is not sufficient evidence for a task-level quality tier.

The provider API availability constraint matters: the currently published DeepSeek API pricing page lists two active API model options (deepseek-flash and deepseek-v4-pro). Do not create an invented third option to satisfy a nominal catalogue count.

## Required validation before submission

1. Record exact API model ID, snapshot/version, benchmark, benchmark version/date, score, and source URL.
2. Separate placements for chat, classification/extraction, summarisation, code, RAG/Q&A, and agentic workloads.
3. Use the same prompt set, decoding configuration, evaluation criteria, and scoring method where possible.
4. Include context limits, latency, reliability, reasoning-token behavior, and price in trade-off notes.
5. Test shortlisted models on representative user prompts before recommending migration.

Sources change frequently; check model availability and benchmark pages on the actual submission date.
