# Pricing sources

All prices are intended to be USD per 1M tokens. The model catalogue currently uses a provisional snapshot dated 2026-12-22. **Do not use it as production billing truth until each model ID, price, cache modifier, batch rule, context surcharge, and provider region has been checked on the official page immediately before submission.**

## Official source pages

| Provider | Official pricing / model source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing and https://platform.claude.com/docs/en/models/overview |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing and https://ai.google.dev/gemini-api/docs/models |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models and https://console.groq.com/docs/pricing |

## Pricing caveats to model explicitly

- Prompt-cache writes and reads have different prices and TTLs. A single cache-read price cannot describe every provider's write/read lifecycle.
- Anthropic cache writes are duration-dependent; some models have model-specific cache-hit multipliers.
- DeepSeek pricing varies between peak and off-peak periods and distinguishes cache-hit from cache-miss input.
- Google pricing may vary by prompt length, context tier, cached tokens, and batch/flex mode.
- Mistral publishes cached-input rates for some, but not all, models.
- Hosted open-weight prices are provider-specific; model weights being open does not imply free inference.
- Batch eligibility, discount, and whether discounts stack with caching must be checked provider by provider.
- Long-context surcharges and output/reasoning-token billing can materially change the estimate.

## Catalogue status

The following entries in `src/models.ts` are a prototype catalogue only. The listed links above are source starting points, not a claim that every current entry has been verified at the exact displayed rate. Record one line per model and one line per pricing modifier, each with exact model ID, rate, official URL, and checked date, before submission.
