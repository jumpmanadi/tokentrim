import { consumeRateLimit, json, method, MODEL_IDS, readJson, supabase } from "./_lib/config.mjs";
import { extractWorkloads } from "./_lib/intake.mjs";

function validateWorkloads(data) {
  if (!data || !Array.isArray(data.lines) || data.lines.length < 1 || data.lines.length > 10) {
    throw new Error("Expected between 1 and 10 workload lines");
  }
  const fields = ["modelId", "requests", "inputTokens", "outputTokens", "task", "quality", "prefixShare", "batchShare"];
  return data.lines.map((line) => {
    if (!line || typeof line !== "object") throw new Error("Invalid workload line");
    if (!MODEL_IDS.includes(line.modelId)) throw new Error("Unknown model identifier");
    if (!Number.isFinite(line.requests) || line.requests < 1 || line.requests > 1e10) throw new Error("Invalid monthly request count");
    if (!Number.isFinite(line.inputTokens) || line.inputTokens < 1 || line.inputTokens > 100_000) throw new Error("Invalid input token count");
    if (!Number.isFinite(line.outputTokens) || line.outputTokens < 0 || line.outputTokens > 16_000) throw new Error("Invalid output token count");
    if (!["chat", "classification", "summarisation", "code", "rag", "agentic"].includes(line.task)) throw new Error("Invalid task type");
    if (!["frontier", "good-enough", "cheapest"].includes(line.quality)) throw new Error("Invalid quality requirement");
    if (![line.prefixShare, line.batchShare].every((n) => Number.isFinite(n) && n >= 0 && n <= 1)) throw new Error("Invalid share value");
    const inferred = Array.isArray(line.inferred)
      ? line.inferred.filter((value) => fields.includes(value))
      : [];
    return { ...line, inferred };
  });
}

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const body = req.body && typeof req.body === "object" ? req.body : await readJson(req, 4000);
    const description = body.description;
    if (typeof description !== "string" || !description.trim() || description.length > 2000) {
      return json(res, 400, { error: "Describe your workload in 1–2,000 characters." });
    }
    if (!(await consumeRateLimit(req, 12, 3600, "intake"))) return json(res, 429, { error: "Too many AI intake attempts. Use the manual form or try again later." });

    // Reserve a conservative fixed worst-case allowance before calling the provider.
    // Failed/refused calls remain reserved: this intentionally fails closed.
    const reserved = await supabase("rpc/reserve_llm_budget", {
      method: "POST",
      body: JSON.stringify({
        p_budget_date: new Date().toISOString().slice(0, 10),
        p_reserve_usd: 0.01,
        p_daily_cap_usd: 5.0,
      }),
    });
    if (reserved !== true) return json(res, 429, { error: "The daily AI processing budget has been reached. Manual entry is still available." });

    const raw = await extractWorkloads(description, MODEL_IDS);
    const lines = validateWorkloads(raw);
    return json(res, 200, { lines, provider: "openai", inferredReviewRequired: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const errorName = error instanceof Error ? error.name : "UnknownError";
    // Log only provider/database failure metadata; never log the prompt or credentials.
    console.error("[api/intake] request failed", { errorName, message: message.slice(0, 240) });
    const status = message.includes("too large") ? 413 : 503;
    return json(res, status, { error: "AI intake is unavailable. Continue with manual entry.", detail: message.slice(0, 180) });
  }
}
