import { createHash } from "node:crypto";

export const MODEL_IDS = [
  "gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna",
  "claude-fable-5-2", "claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5",
  "gemini-4-carbon", "gemini-3.8-flash", "gemini-3.5-flash-lite",
  "mistral-large-4-0", "mistral-5-flash", "mistral-small-2603", "mistral-5-nano",
  "deepseek-v4-pro", "deepseek-flash",
  "openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b",
];

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
export const QUALITIES = ["frontier", "good-enough", "cheapest"];

export function json(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}
export function method(req, res, allowed) {
  if (!allowed.includes(req.method)) {
    res.setHeader("Allow", allowed.join(", "));
    json(res, 405, { error: "Method not allowed" });
    return false;
  }
  return true;
}
export async function readJson(req, maxBytes = 12_000) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw new Error("Request body is too large");
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}
export function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Server is not configured: ${name}`);
  return value;
}
export async function supabase(path, options = {}) {
  const base = env("SUPABASE_URL").replace(/\/$/, "");
  // Prefer the current Supabase Secret API key. Legacy service_role JWT remains
  // supported until the project completes its API-key migration.
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Server is not configured: SUPABASE_SECRET_KEY");
  const isNewSecretKey = key.startsWith("sb_secret_");
  const response = await fetch(`${base}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      // New sb_secret keys are not JWTs and must not be sent as Bearer tokens.
      ...(isNewSecretKey ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Database request failed (${response.status}): ${body.slice(0, 300)}`);
  return body ? JSON.parse(body) : null;
}
export function clientIp(req) {
  return req.headers["x-real-ip"] ||
    String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
}
export function hashIp(ip) {
  return createHash("sha256").update(env("IP_HASH_SECRET") + ":" + ip).digest("hex");
}
export async function consumeRateLimit(req, limit, windowSeconds, scope = "global") {
  const key = hashIp(`${scope}:${clientIp(req)}`);
  const result = await supabase("rpc/consume_rate_limit", {
    method: "POST",
    body: JSON.stringify({ p_bucket_key: key, p_limit: limit, p_window_seconds: windowSeconds }),
  });
  return result === true || result?.allowed === true;
}
export function validateEmail(value) {
  return typeof value === "string" && value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
export function safeReportPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid report");
  const monthlySpend = Number(payload.monthlySpend);
  const optimisedSpend = Number(payload.optimisedSpend);
  const annualSavings = Number(payload.annualSavings);
  if (![monthlySpend, optimisedSpend, annualSavings].every(Number.isFinite) ||
      monthlySpend < 0 || optimisedSpend < 0 || annualSavings < 0 ||
      monthlySpend > 1e9 || optimisedSpend > 1e9 || annualSavings > 1e10) {
    throw new Error("Invalid report totals");
  }
  if (!Array.isArray(payload.lines) || payload.lines.length < 1 || payload.lines.length > 10) {
    throw new Error("A report must contain 1 to 10 workload lines");
  }
  const lines = payload.lines.map((line) => {
    if (!line || typeof line !== "object") throw new Error("Invalid workload line");
    if (!MODEL_IDS.includes(line.modelId) || !Number.isFinite(Number(line.monthlyCost)) ||
        Number(line.monthlyCost) < 0 ||
        !Number.isFinite(Number(line.optimisedMonthlyCost)) || Number(line.optimisedMonthlyCost) < 0 ||
        !Number.isFinite(Number(line.monthlySavings)) || typeof line.task !== "string" ||
        !TASKS.includes(line.task) || typeof line.recommendation !== "string" ||
        line.recommendation.length > 300 ||
        !Number.isFinite(Number(line.requests)) || Number(line.requests) < 1 ||
        !Number.isFinite(Number(line.inputTokens)) || Number(line.inputTokens) < 0 || Number(line.inputTokens) > 100_000 ||
        !Number.isFinite(Number(line.outputTokens)) || Number(line.outputTokens) < 0 || Number(line.outputTokens) > 16_000) {
      throw new Error("Invalid workload line data");
    }
    return {
      modelId: line.modelId,
      task: line.task,
      requests: Number(line.requests),
      inputTokens: Number(line.inputTokens),
      outputTokens: Number(line.outputTokens),
      monthlyCost: Number(line.monthlyCost),
      optimisedMonthlyCost: Number(line.optimisedMonthlyCost),
      monthlySavings: Number(line.monthlySavings),
      recommendation: line.recommendation,
    };
  });
  return {
    monthlySpend, optimisedSpend, annualSavings, lines,
    generatedAt: new Date().toISOString(),
    currency: "USD",
  };
}
