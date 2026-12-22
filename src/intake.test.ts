import { test } from "node:test";
import assert from "node:assert/strict";
import { parseIntake, runIntake } from "./intake.ts";

const ids = ["frontier"];
const valid = {
  modelId: "frontier", requests: 40000, inputTokens: 1500, outputTokens: 300,
  task: "chat", quality: "good-enough", prefixShare: 0.6, batchShare: 0,
  inferred: ["inputTokens", "not-a-field"],
};
const json = (line: object) => JSON.stringify({ lines: [line] });

test("accepts valid output and keeps only recognised inferred fields", () => {
  const parsed = parseIntake(json(valid), ids);
  if (!parsed.ok) throw new Error(parsed.error);
  assert.deepEqual(parsed.lines[0]!.inferred, ["inputTokens"]);
});
test("rejects non-JSON output", () => assert.equal(parseIntake("Not JSON", ids).ok, false));
test("rejects unknown model IDs and out-of-range shares", () => {
  assert.equal(parseIntake(json({ ...valid, modelId: "unknown" }), ids).ok, false);
  assert.equal(parseIntake(json({ ...valid, prefixShare: 60 }), ids).ok, false);
});
test("provider failure falls back to manual mode", async () => {
  const result = await runIntake("A support bot", ids, async () => { throw new Error("provider error"); });
  assert.equal(result.ok, false);
});
test("timeout falls back to manual mode", async () => {
  const result = await runIntake("A support bot", ids, () => new Promise<string>(() => {}), 10);
  assert.equal(result.ok, false);
});
test("rejects more than ten workload lines", () => {
  const result = parseIntake(JSON.stringify({ lines: Array.from({ length: 11 }, () => valid) }), ids);
  assert.equal(result.ok, false);
});
test("rejects an empty workload list", () => assert.equal(parseIntake('{"lines":[]}', ids).ok, false));

test("accepts maximum supported input and output token values", () => {
  const parsed = parseIntake(json({ ...valid, inputTokens: 100000, outputTokens: 16000 }), ids);
  assert.equal(parsed.ok, true);
});
test("rejects input and output values above calculator limits", () => {
  assert.equal(parseIntake(json({ ...valid, inputTokens: 100001 }), ids).ok, false);
  assert.equal(parseIntake(json({ ...valid, outputTokens: 16001 }), ids).ok, false);
});
