import { test } from "node:test";
import assert from "node:assert/strict";
import { analyse, type Line, type Model, type Tier } from "./engine.ts";
import { models as catalogue } from "./models.ts";

const tiers = (tier: Tier) => ({
  chat: tier, classification: tier, summarisation: tier, code: tier, rag: tier, agentic: tier,
});
const models: Model[] = [
  { id: "frontier", tiers: tiers(3), input: 10, output: 30, cacheRead: 1, cacheWrite: 10, batchDiscount: 0.5 },
  { id: "mid", tiers: tiers(2), input: 1, output: 2, cacheRead: 0.1, cacheWrite: 1, batchDiscount: 0.5 },
  { id: "small", tiers: tiers(1), input: 0.2, output: 0.4 },
];
const line: Line = {
  modelId: "frontier", requests: 1_000_000, inputTokens: 1000, outputTokens: 100,
  task: "chat", quality: "frontier", prefixShare: 0, batchShare: 0,
};
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);
const sum = (record: Record<string, number>) => Object.values(record).reduce((a, b) => a + b, 0);

test("current cost uses list input and output prices", () => near(analyse(line, models).current, 13000));
test("cheapest quality recommends the least-cost eligible model", () => {
  const report = analyse({ ...line, quality: "cheapest" }, models);
  assert.equal(report.recommended[0]!.id, "small");
});
test("frontier routing uses only the configured easy-request share", () => {
  const report = analyse(line, models);
  assert.equal(report.recommended.length, 2);
  near(report.savings.routing, 0.3 * (13000 - 1200));
});
test("cost levers reconcile to total savings without double counting", () => {
  const report = analyse({ ...line, prefixShare: 0.8, batchShare: 0.5 }, models);
  near(sum(report.savings), report.current - report.optimised);
});
test("cache and batch discounts do not stack when model says not to", () => {
  const noStack = [{ ...models[0]!, batchStacksWithCache: false }];
  const report = analyse({ ...line, prefixShare: 1, batchShare: 1 }, noStack);
  near(report.savings.batch, 0);
});
test("no cache savings are applied to a replacement model without cache pricing", () => {
  const report = analyse({ ...line, quality: "cheapest", prefixShare: 0.9 }, models);
  near(report.savings.caching, 0);
});
test("unknown current model is rejected", () => {
  assert.throws(() => analyse({ ...line, modelId: "missing" }, models), /Unknown model/);
});
test("invalid workload values are rejected", () => {
  assert.throws(() => analyse({ ...line, requests: -1 }, models), /Invalid workload/);
  assert.throws(() => analyse({ ...line, prefixShare: 1.1 }, models), /Invalid workload/);
});
test("routing candidate must meet minimum task tier", () => {
  const custom = [
    models[0]!,
    { ...models[2]!, input: 0.001, tiers: tiers(1) },
    models[1]!,
  ];
  const report = analyse(line, custom);
  assert.equal(report.recommended[1]!.id, "mid");
});
test("invalid model price is rejected", () => {
  assert.throws(() => analyse(line, [{ ...models[0]!, input: Number.NaN }]), /Invalid model catalogue/);
});
test("negative cached price is rejected", () => {
  assert.throws(() => analyse(line, [{ ...models[0]!, cacheRead: -1 }]), /Invalid model catalogue/);
});
test("invalid batch discount is rejected", () => {
  assert.throws(() => analyse(line, [{ ...models[0]!, batchDiscount: 2 }]), /Invalid model catalogue/);
});

test("an under-qualified current model is replaced even when the upgrade costs more", () => {
  const currentMid: Model = { ...models[1]!, id: "current-mid", tiers: tiers(2), input: 0.1, output: 0.2 };
  const frontierTarget: Model = { ...models[0]!, id: "frontier-target", tiers: tiers(3), input: 10, output: 30 };
  const report = analyse({ ...line, modelId: "current-mid" }, [currentMid, frontierTarget]);
  assert.equal(report.recommended.length, 1);
  assert.equal(report.recommended[0]!.id, "frontier-target");
  near(report.savings.routing, 0);
  assert.ok(report.savings.downgrade < 0, "the required quality upgrade should be shown as a cost increase");
});

test("maximum supported input and output token limits are accepted", () => {
  const report = analyse({ ...line, inputTokens: 100_000, outputTokens: 16_000 }, models);
  assert.ok(Number.isFinite(report.current));
});
test("input and output token values above calculator limits are rejected", () => {
  assert.throws(() => analyse({ ...line, inputTokens: 100_001 }, models), /Invalid workload/);
  assert.throws(() => analyse({ ...line, outputTokens: 16_001 }, models), /Invalid workload/);
});

test("negative cache-write prices are rejected", () => {
  assert.throws(() => analyse(line, [{ ...models[0]!, cacheWrite: -0.1 }]), /Invalid model catalogue/);
});

test("provider batch availability and cache stacking are explicitly configured", () => {
  const google = catalogue.find((model) => model.id === "gemini-3.8-flash")!;
  const deepseek = catalogue.find((model) => model.id === "deepseek-v4-pro")!;
  const qwen = catalogue.find((model) => model.id === "qwen/qwen3.8-27b")!;
  const groqOss = catalogue.find((model) => model.id === "openai/gpt-oss-120b")!;
  const mistral = catalogue.find((model) => model.id === "mistral-5-flash")!;
  assert.equal(google.batchDiscount, 0.5);
  assert.equal(deepseek.batchDiscount, 0);
  assert.equal(qwen.batchDiscount, 0);
  assert.equal(groqOss.batchDiscount, 0.5);
  assert.equal(groqOss.batchStacksWithCache, false);
  assert.equal(mistral.batchStacksWithCache, false);
});

test("Mistral Small 4 uses its current API ID and cached-input rate", () => {
  const small = catalogue.find((model) => model.id === "mistral-small-2603");
  assert.ok(small);
  assert.equal(small.cacheRead, 0.015);
  assert.equal(catalogue.some((model) => model.id === "mistral-small-4-0-26-03"), false);
});
