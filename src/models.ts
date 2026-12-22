import type { Model, Task, Tier } from "./engine.ts";

// Prices are USD per 1M tokens. Quality tiers are per-task provisional judgments.
// Verify every provider price/cache/batch rule before each release.
export const PRICES_CHECKED = "2026-12-22 (Gemini 3.8 Flash rate auto-updates 2027-01-01; Gemini 4 cache writes update 2027-01-12)";
const tasks: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
type TierVector = [Tier, Tier, Tier, Tier, Tier, Tier];
type Row = [string, number, number, number?, number?];
const rows: Row[] = [
  ["gpt-6.3-astra", 8, 40, 0.4, 10],
  ["gpt-6.2-sol", 2, 10, 0.1, 2.5],
  ["gpt-6.1-terra", 1, 5, 0.05, 1.25],
  ["gpt-6-luna", 0.1, 0.5, 0.01, 0.125],
  ["claude-fable-5-2", 8, 40, 0.2, 10],
  ["claude-opus-5-6", 4, 20, 0.2, 5],
  ["claude-sonnet-5-6", 2, 10, 0.1, 2.5],
  ["claude-haiku-5-5", 0.1, 0.5, 0.01, 0.125],
  ["gemini-4-carbon", 4, 20, 0.2],
  ["gemini-3.8-flash", 0.75, 3.75, 0.075],
  ["gemini-3.5-flash-lite", 0.3, 2.5, 0.03],
  ["mistral-large-4-0", 0.7, 2.1, 0.07],
  ["mistral-5-flash", 0.21, 0.6, 0.025],
  ["mistral-small-4-0-26-03", 0.15, 0.6],
  ["mistral-5-nano", 0.105, 0.3, 0.0125],
  ["deepseek-v4-pro", 1.32, 3.96, 0.044],
  ["deepseek-flash", 0.3, 1.2, 0.006],
  ["openai/gpt-oss-120b", 0.33, 0.71, 0.17],
  ["qwen/qwen3.8-27b", 0.8, 4],
  ["openai/gpt-oss-20b", 0.17, 0.36, 0.09],
];

// Ordering: chat, classification/extraction, summarisation, code, RAG/Q&A, agentic.
// These are transparent starting hypotheses, not claims of equivalence between models.
const tiers: Record<string, TierVector> = {
  "gpt-6.3-astra": [3, 3, 3, 3, 3, 3],
  "gpt-6.2-sol": [3, 2, 3, 3, 2, 3],
  "gpt-6.1-terra": [2, 2, 2, 2, 2, 2],
  "gpt-6-luna": [2, 2, 2, 1, 1, 1],
  "claude-fable-5-2": [3, 2, 3, 3, 3, 3],
  "claude-opus-5-6": [3, 2, 3, 3, 3, 3],
  "claude-sonnet-5-6": [3, 2, 3, 3, 2, 2],
  "claude-haiku-5-5": [2, 3, 2, 1, 1, 1],
  "gemini-4-carbon": [3, 3, 3, 3, 3, 3],
  "gemini-3.8-flash": [2, 2, 2, 3, 2, 3],
  "gemini-3.5-flash-lite": [1, 3, 2, 1, 1, 2],
  "mistral-large-4-0": [3, 2, 3, 3, 3, 3],
  "mistral-5-flash": [2, 2, 2, 3, 2, 3],
  "mistral-small-4-0-26-03": [2, 2, 2, 2, 2, 2],
  "mistral-5-nano": [1, 2, 2, 1, 1, 2],
  "deepseek-v4-pro": [3, 2, 3, 3, 3, 3],
  "deepseek-flash": [2, 2, 2, 2, 2, 2],
  "openai/gpt-oss-120b": [3, 2, 3, 3, 3, 3],
  "qwen/qwen3.8-27b": [2, 2, 2, 3, 2, 3],
  "openai/gpt-oss-20b": [1, 2, 1, 1, 1, 2],
};

const toTaskTiers = (id: string): Record<Task, Tier> => {
  const values = tiers[id];
  if (!values) throw new Error(`Missing task tier mapping for ${id}`);
  return Object.fromEntries(tasks.map((task, index) => [task, values[index]])) as Record<Task, Tier>;
};

const postJan2027 = Date.now() >= Date.UTC(2027, 0, 1);
const postGemini4CacheChange = Date.now() >= Date.UTC(2027, 0, 12);
export const models: Model[] = rows.map(([id, baseInput, baseOutput, baseCacheRead, baseCacheWrite]) => {
  // Google has published scheduled Gemini 3.8 Flash and Gemini 4 pricing changes.
  const futureGeminiPrice = id === "gemini-3.8-flash" && postJan2027;
  const futureGemini4CacheWrite = id === "gemini-4-carbon" && postGemini4CacheChange;
  const input = futureGeminiPrice ? 1.5 : baseInput;
  const output = futureGeminiPrice ? 7.5 : baseOutput;
  const cacheRead = futureGeminiPrice ? 0.15 : baseCacheRead;
  const cacheWrite = futureGemini4CacheWrite ? baseInput * 1.25 : baseCacheWrite;
  return {
  id, tiers: toTaskTiers(id), input, output, cacheRead, cacheWrite,
  // Groq's documented Batch models include GPT-OSS 20B/120B, but not Qwen 3.8 27B.
  // DeepSeek's current API pricing page has no batch pricing.
  batchDiscount:
    id.startsWith("deepseek") || id === "qwen/qwen3.8-27b" ? 0 : 0.5,
  // Only enable stacking where provider docs explicitly demonstrate it:
  // Anthropic supports cache with Message Batches; Gemini Batch tables list
  // cached-token rates at half of Standard. Other providers use the cheaper
  // of caching or batch until stacking is explicitly verified.
  batchStacksWithCache: id.startsWith("claude-") || id.startsWith("gemini-"),
  };
});
