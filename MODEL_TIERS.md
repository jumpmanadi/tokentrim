# Model quality tiers

**Status: provisional, evidence-linked engineering judgment.** The assignment permits provider documentation as evidence. The mapping below links each listed model to an official model card and explains the intended-use basis for each task tier. These are not benchmark scores or a claim that model outputs are interchangeable. Before production use, run the same representative prompt/evaluation set for each task and replace the judgment with measured quality, latency and cost results.

## Tier definitions

- **Tier 3 — frontier requirement:** use for high-stakes, complex reasoning or difficult tasks where failures are expensive.
- **Tier 2 — good enough:** candidate for standard production tasks after task-specific evaluation.
- **Tier 1 — lowest-cost candidate:** suitable for simple, constrained tasks only after tests show an acceptable error rate.

Tier numbers are relative within this prototype catalogue. They are not a universal quality scale.

## Task-specific placement matrix

Order in the vectors is **chat / classification & extraction / summarisation / code generation / RAG & Q&A / agentic multi-step**.

| Provider and model ID | Tier vector | Provider evidence |
|---|---|---|
| OpenAI `gpt-6.3-astra` | 3 / 3 / 3 / 3 / 3 / 3 | [Official model card](https://developers.openai.com/api/docs/models/gpt-6.3-astra) describes flagship reasoning/coding capability and extended context. |
| OpenAI `gpt-6.2-sol` | 3 / 2 / 3 / 3 / 2 / 3 | [Official model card](https://developers.openai.com/api/docs/models/gpt-6.2-sol) positions it for everyday work, code and agent-scale use. |
| OpenAI `gpt-6.1-terra` | 2 / 2 / 2 / 2 / 2 / 2 | [Official model catalogue](https://developers.openai.com/api/docs/models) lists it as a middle model in the GPT-6 family; the uniform Tier 2 assignment is a conservative judgment pending workload tests. |
| OpenAI `gpt-6-luna` | 2 / 2 / 2 / 1 / 1 / 1 | [Official model catalogue](https://developers.openai.com/api/docs/models) positions Luna as the smallest, lowest-priced GPT-6 tier. The lower code/RAG/agentic placements are a cost/complexity judgment, not a published score. |
| Anthropic `claude-fable-5-2` | 3 / 2 / 3 / 3 / 3 / 3 | [Fable 5.2 model card](https://platform.claude.com/docs/en/models/fable-5-2/overview) describes demanding reasoning and long-horizon agentic work. |
| Anthropic `claude-opus-5-6` | 3 / 2 / 3 / 3 / 3 / 3 | [Claude models overview](https://platform.claude.com/docs/en/models/overview) identifies Opus as a complex-project and long-running agentic coding model. |
| Anthropic `claude-sonnet-5-6` | 3 / 2 / 3 / 3 / 2 / 2 | [Claude models overview](https://platform.claude.com/docs/en/models/overview) presents Sonnet as a speed/intelligence balance. Tier 3 chat/summarisation/code are a judgment pending evaluation. |
| Anthropic `claude-haiku-5-5` | 2 / 3 / 2 / 1 / 1 / 1 | [Haiku 5.5 model card](https://platform.claude.com/docs/en/models/haiku-5-5/overview) explicitly targets high-volume, latency-sensitive classification, extraction and routing. |
| Google `gemini-4-carbon` | 3 / 3 / 3 / 3 / 3 / 3 | [Gemini pricing/model page](https://ai.google.dev/gemini-api/docs/pricing#gemini-4-carbon) describes its reasoning, engineering, science and autonomous multi-step-agent focus. |
| Google `gemini-3.8-flash` | 2 / 2 / 2 / 3 / 2 / 3 | [Gemini model page](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.8-flash) describes long-horizon software engineering, autonomous agents and enterprise workflows. |
| Google `gemini-3.5-flash-lite` | 1 / 3 / 2 / 1 / 1 / 2 | [Gemini model page](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite) targets high-volume agentic tasks, translation and simple data processing; Tier 3 classification is a judgment based on that positioning. |
| Mistral `mistral-large-4-0` | 3 / 2 / 3 / 3 / 3 / 3 | [Mistral Large 4 model page](https://docs.mistral.ai/models/mistral-large-4-0/) places it in the generalist family for reasoning, coding, tools and agentic tasks. |
| Mistral `mistral-5-flash` | 2 / 2 / 2 / 3 / 2 / 3 | [Mistral 5 release note](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview) describes Flash as designed for agentic and coding workloads. |
| Mistral `mistral-small-4-0-26-03` | 2 / 2 / 2 / 2 / 2 / 2 | [Mistral models and pricing](https://docs.mistral.ai/inference/pricing) lists Small 4 as a generalist model; uniform Tier 2 is a conservative judgment. |
| Mistral `mistral-5-nano` | 1 / 2 / 2 / 1 / 1 / 2 | [Mistral 5 release note](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview) describes Nano as a latency- and cost-sensitive model for reasoning and agentic workloads. |
| DeepSeek `deepseek-v4-pro` | 3 / 2 / 3 / 3 / 3 / 3 | [Official DeepSeek model and pricing page](https://api-docs.deepseek.com/quick_start/pricing/) documents the active Pro model and its long context/tool/function capabilities. |
| DeepSeek `deepseek-flash` | 2 / 2 / 2 / 2 / 2 / 2 | [Official DeepSeek model and pricing page](https://api-docs.deepseek.com/quick_start/pricing/) documents Flash as the lower-cost active model. Task-specific Tier 2 values are provisional. |
| Groq-hosted `openai/gpt-oss-120b` | 3 / 2 / 3 / 3 / 3 / 3 | [Groq model card](https://console.groq.com/docs/model/openai/gpt-oss-120b) documents reasoning, tools, code and JSON-schema capabilities. |
| Groq-hosted `qwen/qwen3.8-27b` | 2 / 2 / 2 / 3 / 2 / 3 | [Groq model card](https://console.groq.com/docs/model/qwen/qwen3.8-27b) documents coding, reasoning, tool-use and JSON-schema capabilities; this model is marked preview. |
| Groq-hosted `openai/gpt-oss-20b` | 1 / 2 / 1 / 1 / 1 / 2 | [Groq model catalogue](https://console.groq.com/docs/models) lists the smaller hosted GPT-OSS option; the lower task tiers are conservative cost/complexity judgments. |

## Method and limitations

The tier vectors are kept in `src/models.ts`, so the calculator uses one deterministic, task-specific source of truth. The model card and pricing links above justify the broad capability assumptions, but they do not prove that a particular model will meet an individual team's quality bar.

No benchmark score has been invented. The assignment asks for public benchmarks/leaderboards or provider documentation; official model cards are linked for every model. To strengthen this section before final submission, record dated task-specific results from your own sample set and, where comparable, add published benchmark scores (for example, coding, reasoning, instruction-following, extraction and retrieval-grounded QA). A single global leaderboard should not be used to infer quality for all six tasks.

For any model without a public task-specific score, the placement is explicitly a judgment call. The main judgments are:
- cheaper/smaller models get lower code, long-context RAG and agentic tiers unless the provider specifically positions them for those tasks;
- models explicitly positioned for classification/extraction can rate higher on those tasks even if their general chat tier is lower;
- provider marketing descriptions are signals, not independent evidence of quality;
- real workload quality should be assessed using answer correctness, schema adherence, hallucination rate, latency and cost on the same prompts.

DeepSeek's current API pricing page lists two active API models (Flash and V4 Pro), so the catalogue does not invent a third DeepSeek-hosted tier. Groq is the hosted open-weight provider and supplies three model choices.
