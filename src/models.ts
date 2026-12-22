import type { Model, Tier } from "./engine.ts";

// Provisional task tiers: a single general tier is NOT a task-specific benchmark.
// All prices are USD per 1M tokens. Re-verify before each production release.
export const PRICES_CHECKED = "2026-12-22";
const t = (n: Tier) => ({
  chat: n, classification: n, summarisation: n, code: n, rag: n, agentic: n,
});
type Row = [string, Tier, number, number, number?, number?];
const rows: Row[] = [
  ["gpt-6.3-astra", 3, 8, 40, 0.4, 10],
  ["gpt-6.2-sol", 3, 2, 10, 0.1, 2.5],
  ["gpt-6.1-terra", 2, 1, 5, 0.05, 1.25],
  ["gpt-6-luna", 1, 0.1, 0.5, 0.01, 0.125],
  ["claude-fable-5-2", 3, 8, 40, 0.2, 10],
  ["claude-opus-5-6", 3, 4, 20, 0.2, 5],
  ["claude-sonnet-5-6", 3, 2, 10, 0.1, 2.5],
  ["claude-haiku-5-5", 2, 0.1, 0.5, 0.01, 0.125],
  ["gemini-4-carbon", 3, 4, 20, 0.2],
  ["gemini-3.8-flash", 2, 0.75, 3.75, 0.075],
  ["gemini-3.5-flash-lite", 1, 0.3, 2.5, 0.03],
  ["mistral-large-4-0", 3, 0.7, 2.1, 0.07],
  ["mistral-5-flash", 2, 0.21, 0.6, 0.025],
  ["mistral-small-4-0-26-03", 1, 0.15, 0.6],
  ["mistral-5-nano", 1, 0.105, 0.3, 0.0125],
  ["deepseek-v4-pro", 3, 1.32, 3.96, 0.044],
  ["deepseek-flash", 2, 0.3, 1.2, 0.006],
  ["openai/gpt-oss-120b", 3, 0.33, 0.71, 0.17],
  ["qwen/qwen3.8-27b", 2, 0.8, 4],
  ["openai/gpt-oss-20b", 1, 0.17, 0.36, 0.09],
];
export const models: Model[] = rows.map(([id, tier, input, output, cacheRead, cacheWrite]) => ({
  id, tiers: t(tier), input, output, cacheRead, cacheWrite,
  // DeepSeek has no batch discount. Groq currently documents batch availability
  // for GPT-OSS 20B/120B, but not the Qwen preview model.
  batchDiscount: id.startsWith("deepseek") || id === "qwen/qwen3.8-27b" ? 0 : 0.5,
  // Groq batch pricing explicitly does not stack with its prompt-cache discount.
  batchStacksWithCache: !id.startsWith("openai/gpt-oss"),
}));
