# Pricing sources

**Snapshot checked:** 2026-12-22. All prices are USD per 1M tokens unless marked otherwise. The frontend calculator uses standard API rates, not priority/fast tiers.

The calculator currently caps input at 100,000 tokens and output at 16,000 tokens per request. This stays below the OpenAI 272k short-context pricing threshold and avoids applying base rates to much larger prompt tiers. This is a product guard, not a provider context limit.

## OpenAI

- Pricing: https://developers.openai.com/api/docs/pricing
- Prompt caching: https://developers.openai.com/api/docs/guides/prompt-caching
- Batch: https://developers.openai.com/api/docs/guides/batch

| API model ID | Input | Output | Cached input | 30m cache write | 12h cache write |
|---|---:|---:|---:|---:|---:|
| `gpt-6.3-astra` | $8.00 | $40.00 | $0.40 | $10.00 | $20.00 |
| `gpt-6.2-sol` | $2.00 | $10.00 | $0.10 | $2.50 | $5.00 |
| `gpt-6.1-terra` | $1.00 | $5.00 | $0.05 | $1.25 | $2.50 |
| `gpt-6-luna` | $0.10 | $0.50 | $0.01 | $0.125 | $0.25 |

OpenAI Batch API is 50% below synchronous Standard. Prompt caching is enabled by default on supported models; cache writes are billed at the cache-write rate rather than as an extra surcharge. The calculator conservatively does **not** stack its batch and cache estimates for OpenAI because the current public Batch guide does not explicitly guarantee that combined pricing interaction. Requests with more than 272,000 input tokens (including cached input) can use Long pricing; the calculator's 100k input limit avoids that tier.

## Anthropic

- Pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Models: https://platform.claude.com/docs/en/models/overview
- Prompt caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Message Batches: https://platform.claude.com/docs/en/build-with-claude/message-batches

| API model ID | Input | Output | Cache read | 5m cache write | 1h cache write |
|---|---:|---:|---:|---:|---:|
| `claude-fable-5-2` | $8.00 | $40.00 | $0.20 | $10.00 | $16.00 |
| `claude-opus-5-6` | $4.00 | $20.00 | $0.20 | $5.00 | $8.00 |
| `claude-sonnet-5-6` | $2.00 | $10.00 | $0.10 | $2.50 | $4.00 |
| `claude-haiku-5-5` | from $0.10 | from $0.50 | $0.01 | $0.125 | $0.20 |

The Haiku base price is documented as “from” and can change with prompt tier; the app's 100k input cap keeps the estimate in the lower prompt range. Batch is 50% below Standard. Prompt caching can be used in Message Batches; cache hits are best-effort because requests may process concurrently and in any order. The engine assumes the documented cache/batch interaction for Anthropic, but actual cache-hit rate is workload-dependent.

## Google Gemini

- Pricing: https://ai.google.dev/gemini-api/docs/pricing
- Models: https://ai.google.dev/gemini-api/docs/models
- Context caching: https://ai.google.dev/gemini-api/docs/caching

| API model ID | Standard input | Standard output | Cached input | Batch input | Batch output |
|---|---:|---:|---:|---:|---:|
| `gemini-4-carbon` | $4.00 | $20.00 | $0.20 | $2.00 | $10.00 |
| `gemini-3.8-flash` | $0.75 through 2026-12-31; $1.50 from 2027-01-01 | $3.75 through 2026-12-31; $7.50 from 2027-01-01 | $0.075 through 2026-12-31; $0.15 from 2027-01-01 | 50% of Standard | 50% of Standard |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 | $0.15 | $1.25 |

Gemini 4 Carbon currently lists implicit caching only; Google has announced a 2027-01-12 change to Gemini 4 cache-write pricing and minimum TTL. Gemini 3.8 Flash prices double on 2027-01-01; `src/models.ts` switches those model rates automatically on that date. Google Batch tables list corresponding cached-input rates at half of Standard, so the engine permits cache and batch discounts to combine for Gemini.

Gemini 3.8 Flash and 3.5 Flash-Lite also list cache-storage prices of $0.50 and $1.00 per 1M stored tokens per hour respectively. The current engine does not include that storage fee because the form does not collect cache lifetime or prefix residency hours. Its Gemini caching estimate can therefore be optimistic when explicit context caching is used. Add a cache-retention input and storage calculation before presenting those figures as exact.

## Mistral

- Pricing: https://docs.mistral.ai/inference/pricing
- Batch processing: https://docs.mistral.ai/inference/batch-processing
- Prompt caching: https://docs.mistral.ai/inference/prompt-caching
- Release note: https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview

| API model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| `mistral-large-4-0` | $0.70 | $2.10 | $0.07 |
| `mistral-5-flash` | $0.21 | $0.60 | $0.025 |
| `mistral-small-4-0-26-03` | $0.15 | $0.60 | Not listed |
| `mistral-5-nano` | $0.105 | $0.30 | $0.0125 |

Mistral's Batch Processing page states a 50% discount for asynchronous inference. Its pricing page lists cache-hit rates for the supported models above. Since the public documentation does not clearly specify whether batch and cache reductions stack, the calculator conservatively applies the cheaper of the two for Mistral rather than adding both discounts.

## DeepSeek

- Official model IDs and pricing: https://api-docs.deepseek.com/quick_start/pricing/

| API model ID | Peak cache miss input | Peak cached input | Peak output |
|---|---:|---:|---:|
| `deepseek-v4-pro` | $1.32 | $0.044 | $3.96 |
| `deepseek-flash` | $0.30 | $0.006 | $1.20 |

DeepSeek publishes separate peak and off-peak rates; the catalogue uses peak rates so it does not assume the user runs traffic at off-peak times. The current pricing page documents two active API model choices, so a third DeepSeek model is not invented to satisfy the assignment's requested three-size spread. No DeepSeek batch discount is applied because the cited official pricing page does not publish one.

## Groq-hosted open-weight models

- Model catalogue/pricing: https://console.groq.com/docs/models
- GPT-OSS 120B: https://console.groq.com/docs/model/openai/gpt-oss-120b
- Qwen 3.8 27B: https://console.groq.com/docs/model/qwen/qwen3.8-27b
- Batch API: https://console.groq.com/docs/batch
- Prompt caching: https://console.groq.com/docs/prompt-caching

| API model ID | Input | Output | Cached input |
|---|---:|---:|---:|
| `openai/gpt-oss-120b` | $0.33 | $0.71 | $0.17 |
| `qwen/qwen3.8-27b` | $0.80 | $4.00 | Not listed |
| `openai/gpt-oss-20b` | $0.17 | $0.36 | $0.09 |

Groq's Batch API gives a 50% discount for GPT-OSS 20B/120B, but not Qwen 3.8 27B. Groq explicitly says the batch discount does not stack with prompt caching, so the calculator chooses the cheaper lever for those models. Prompt caching currently applies only to GPT-OSS 20B/120B in the cited documentation.

## Engine assumptions and limits

The cost engine assumes a 90% hit rate on repeated input prefixes. The remaining 10% of those prefixes are treated as uncached input or a cache write where the provider publishes a write price. This is a scenario assumption, not a guaranteed cache hit ratio. It does not model every provider's minimum prefix length, cache expiry, region, storage residency, long-context surcharge, reasoning-token treatment, or endpoint eligibility.

The model catalogue is updated as a dated snapshot, not a live pricing feed. Always recheck the linked official price page immediately before using an estimate or submitting the take-home. Prices can change without a code release.
