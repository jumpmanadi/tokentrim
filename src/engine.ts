export type Tier = 1 | 2 | 3;
export type Quality = "frontier" | "good-enough" | "cheapest";
export type Task = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";

export interface Model {
  id: string;
  tiers: Record<Task, Tier>;
  input: number;
  output: number;
  cacheRead?: number;
  cacheWrite?: number;
  batchDiscount?: number;
  batchStacksWithCache?: boolean;
}

export interface Line {
  modelId: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: Task;
  quality: Quality;
  prefixShare: number;
  batchShare: number;
}

export const CACHE_HIT_RATE = 0.9;
export const ROUTE_SHARE = 0.3;
export const COMMIT_DISCOUNT = 0.2;
export const MAX_INPUT_TOKENS = 100_000;
export const MAX_OUTPUT_TOKENS = 16_000;
const MIN_TIER: Record<Quality, Tier> = { frontier: 3, "good-enough": 2, cheapest: 1 };
const TASKS: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];

interface Part { model: Model; share: number }

function cost(line: Line, parts: Part[], cache: boolean, batch: boolean): number {
  return parts.reduce((total, { model: m, share }) => {
    const n = line.requests * share;
    const output = (n * line.outputTokens * m.output) / 1e6;
    const plainInput = (n * line.inputTokens * m.input) / 1e6;
    let input = plainInput;
    let cached = false;
    if (cache && m.cacheRead !== undefined) {
      const prefixPrice =
        CACHE_HIT_RATE * m.cacheRead + (1 - CACHE_HIT_RATE) * (m.cacheWrite ?? m.input);
      const withCache =
        (n * line.inputTokens *
          (line.prefixShare * prefixPrice + (1 - line.prefixShare) * m.input)) / 1e6;
      if (withCache < plainInput) {
        input = withCache;
        cached = true;
      }
    }
    let sum = input + output;
    if (batch && m.batchDiscount) {
      let saving = line.batchShare * m.batchDiscount * sum;
      if (cached && !m.batchStacksWithCache) {
        const batchOnly = (plainInput + output) * (1 - m.batchDiscount);
        saving = line.batchShare * Math.max(0, sum - batchOnly);
      }
      sum -= saving;
    }
    return total + sum;
  }, 0);
}

function validateLine(line: Line): void {
  if (!Number.isFinite(line.requests) || line.requests <= 0 ||
      !Number.isFinite(line.inputTokens) || line.inputTokens < 0 || line.inputTokens > MAX_INPUT_TOKENS ||
      !Number.isFinite(line.outputTokens) || line.outputTokens < 0 || line.outputTokens > MAX_OUTPUT_TOKENS ||
      !Number.isFinite(line.prefixShare) || line.prefixShare < 0 || line.prefixShare > 1 ||
      !Number.isFinite(line.batchShare) || line.batchShare < 0 || line.batchShare > 1 ||
      !Object.hasOwn(MIN_TIER, line.quality) || !TASKS.includes(line.task)) {
    throw new Error("Invalid workload values");
  }
}

export function analyse(line: Line, models: Model[]) {
  validateLine(line);
  if (models.length === 0) throw new Error("At least one model is required");
  for (const model of models) {
    if (!model.id || !Number.isFinite(model.input) || model.input < 0 ||
        !Number.isFinite(model.output) || model.output < 0 ||
        !model.tiers || TASKS.some((task) => ![1, 2, 3].includes(model.tiers[task])) ||
        (model.cacheRead !== undefined && (!Number.isFinite(model.cacheRead) || model.cacheRead < 0)) ||
        (model.cacheWrite !== undefined && (!Number.isFinite(model.cacheWrite) || model.cacheWrite < 0)) ||
        (model.batchDiscount !== undefined &&
          (!Number.isFinite(model.batchDiscount) || model.batchDiscount < 0 || model.batchDiscount > 1))) {
      throw new Error(`Invalid model catalogue entry: ${model.id || "unnamed"}`);
    }
  }
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const eligible = models.filter((m) => m.tiers[line.task] >= MIN_TIER[line.quality]);
  const price = (m: Model) => cost(line, [{ model: m, share: 1 }], false, false);
  const options = [...eligible].sort((a, b) => price(a) - price(b)).slice(0, 3);
  const stay: Part[] = [{ model: current, share: 1 }];
  const baseline = cost(line, stay, false, false);
  const best = options[0];
  const currentMeetsQuality = current.tiers[line.task] >= MIN_TIER[line.quality];
  // Never recommend keeping an under-qualified current model just because it is cheaper.
  const changeModel = best && (
    (!currentMeetsQuality && best.id !== current.id) || price(best) < baseline
  );
  const downgraded = changeModel ? [{ model: best!, share: 1 }] : stay;
  const afterDowngrade = cost(line, downgraded, false, false);
  let parts = downgraded;
  // Routing is safe only when the retained current model already meets the requested tier.
  if (line.quality === "frontier" && currentMeetsQuality && downgraded === stay) {
    const small = [...models]
      .filter((m) => m.tiers[line.task] >= 2)
      .sort((a, b) => price(a) - price(b))[0];
    if (small && price(small) < baseline) {
      parts = [
        { model: current, share: 1 - ROUTE_SHARE },
        { model: small, share: ROUTE_SHARE },
      ];
    }
  }
  const afterRouting = cost(line, parts, false, false);
  const afterCache = cost(line, parts, true, false);
  const afterBatch = cost(line, parts, true, true);
  const final = afterBatch * (1 - COMMIT_DISCOUNT);
  return {
    current: baseline,
    optimised: final,
    recommended: parts.map((p) => ({ id: p.model.id, share: p.share })),
    options: options.map((m) => m.id),
    savings: {
      downgrade: baseline - afterDowngrade,
      routing: afterDowngrade - afterRouting,
      caching: afterRouting - afterCache,
      batch: afterCache - afterBatch,
      commitment: afterBatch - final,
    },
  };
}
