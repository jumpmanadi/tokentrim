# Pricing sources

All catalogue prices are intended to be USD per 1M tokens. The price snapshot is dated **2026-12-22**. It is a prototype snapshot, not a guarantee of what an account will be billed. Verify model ID, account tier, geography, prompt length, reasoning mode, cache TTL, batch eligibility and pricing immediately before submission or production use.

## OpenAI

Official pricing: https://developers.openai.com/api/docs/pricing  
Official model catalogue: https://developers.openai.com/api/docs/models

| Model ID | Input | Output | Cached input | 30-minute cache write |
|---|---:|---:|---:|---:|
| gpt-6.3-astra | $8.00 | $40.00 | $0.40 | $10.00 |
| gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $2.50 |
| gpt-6.1-terra | $1.00 | $5.00 | $0.05 | $1.25 |
| gpt-6-luna | $0.10 | $0.50 | $0.01 | $0.125 |

The provider also lists 12-hour cache writes at a higher rate; the prototype models only the shorter write duration. Batch pricing is model/endpoint dependent and is simplified as 50% in this catalogue.

## Anthropic

Official model catalogue: https://platform.claude.com/docs/en/models/overview  
Official pricing: https://platform.claude.com/docs/en/about-claude/pricing  
Prompt caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching

| Model ID | Input | Output | Cache read | 5-minute cache write |
|---|---:|---:|---:|---:|
| claude-fable-5-2 | $8.00 | $40.00 | $0.20 | $10.00 |
| claude-opus-5-6 | $4.00 | $20.00 | $0.20 | $5.00 |
| claude-sonnet-5-6 | $2.00 | $10.00 | $0.10 | $2.50 |
| claude-haiku-5-5 | from $0.10 | from $0.50 | $0.01 | $0.125 |

Anthropic also offers a 1-hour cache write at a higher multiplier. Haiku pricing varies with prompt length; the current engine does not model its higher long-prompt tier. Anthropic batch/cache interaction rules are provider-specific; the implementation currently assumes stacking and should be checked against the exact model/endpoint before release.

## Google Gemini

Official pricing: https://ai.google.dev/gemini-api/docs/pricing  
Official models: https://ai.google.dev/gemini-api/docs/models

| Model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| gemini-4-carbon | $4.00 | $20.00 | $0.20 |
| gemini-3.8-flash | $0.75 | $3.75 | $0.075 |
| gemini-3.5-flash-lite | $0.30 | $2.50 | $0.03 |

The engine does not include context-length pricing tiers or cache storage fees. Confirm current availability and exact prices in the official pricing page before using any estimate commercially.

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing  
Official model cards: https://docs.mistral.ai/models/

| Model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| mistral-large-4-0 | $0.70 | $2.10 | $0.07 |
| mistral-5-flash | $0.21 | $0.60 | $0.025 |
| mistral-small-4-0-26-03 | $0.15 | $0.60 | Not modelled |
| mistral-5-nano | $0.105 | $0.30 | $0.0125 |

Mistral 5 Flash and Nano were announced as public preview models on 2026-12-17: https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview. Batch and priority pricing are additional modes and must be checked for each model.

## DeepSeek

Official pricing and API model names: https://api-docs.deepseek.com/quick_start/pricing/

| Model ID | Input (peak, cache miss) | Output (peak) | Cached input (peak) |
|---|---:|---:|---:|
| deepseek-v4-pro | $1.32 | $3.96 | $0.044 |
| deepseek-flash | $0.30 | $1.20 | $0.006 |

DeepSeek publishes different peak and off-peak prices; this prototype uses peak rates conservatively. The official API catalogue currently exposes these two model choices, so it does not provide three distinct API tiers. Do not invent a third model solely to satisfy a checklist. DeepSeek pricing is subject to change; the engine models cached input but not schedule-specific off-peak discounts.

## Groq hosted open-weight models

Official model catalogue and pricing: https://console.groq.com/docs/models  
Batch API: https://console.groq.com/docs/batch  
Prompt caching: https://console.groq.com/docs/prompt-caching

| API model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| openai/gpt-oss-120b | $0.33 | $0.71 | $0.17 |
| qwen/qwen3.8-27b | $0.80 | $4.00 | Not modelled |
| openai/gpt-oss-20b | $0.17 | $0.36 | $0.09 |

Groq documents 50% batch pricing for GPT-OSS 20B and 120B; its batch discount does not stack with prompt caching. Qwen 3.8 27B is a preview model and is not included in the currently documented Groq batch model list. The engine excludes it from batch savings.

## Calculation limitations

The engine uses a single cache-hit assumption and a simplified blend of cache-hit and cache-write costs. Real providers differ in TTL, cache eligibility, cache minimum-prefix size, storage fees, and whether batch/cache discounts stack. The cost engine is deliberately deterministic, but its estimates remain approximate until these mechanics are represented provider by provider.
