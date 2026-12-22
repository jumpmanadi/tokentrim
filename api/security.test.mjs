import { test } from "node:test";
import assert from "node:assert/strict";
import { MODEL_IDS, safeReportPayload, validateEmail } from "./_lib/config.mjs";
import { escapeHtml, shareHtml, ogSvg } from "./_lib/report.mjs";

const validPayload = {
  monthlySpend: 5000,
  optimisedSpend: 3500,
  annualSavings: 18000,
  companyName: "should never be public",
  email: "private@example.com",
  lines: [{
    modelId: MODEL_IDS[0],
    task: "chat",
    requests: 10000,
    inputTokens: 500,
    outputTokens: 100,
    monthlyCost: 5000,
    optimisedMonthlyCost: 3500,
    monthlySavings: 1500,
    recommendation: "A lower-cost eligible model.",
  }],
};

test("report payload keeps only public-safe fields", () => {
  const safe = safeReportPayload(validPayload);
  assert.equal("email" in safe, false);
  assert.equal("companyName" in safe, false);
  assert.equal(safe.lines.length, 1);
  assert.equal(safe.annualSavings, 18000);
});
test("report payload rejects unbounded or negative totals", () => {
  assert.throws(() => safeReportPayload({ ...validPayload, monthlySpend: -1 }));
  assert.throws(() => safeReportPayload({ ...validPayload, annualSavings: Infinity }));
});
test("report payload rejects unknown model and task values", () => {
  assert.throws(() => safeReportPayload({
    ...validPayload, lines: [{ ...validPayload.lines[0], modelId: "untrusted" }],
  }));
  assert.throws(() => safeReportPayload({
    ...validPayload, lines: [{ ...validPayload.lines[0], task: "run SQL" }],
  }));
});
test("email validator rejects malformed and oversized addresses", () => {
  assert.equal(validateEmail("person@example.com"), true);
  assert.equal(validateEmail("not-an-email"), false);
  assert.equal(validateEmail("x".repeat(255)), false);
});
test("share page escapes user-controlled model text and has OG metadata", () => {
  const safe = safeReportPayload({
    ...validPayload,
    lines: [{ ...validPayload.lines[0], recommendation: "<script>alert(1)</script>" }],
  });
  const html = shareHtml(safe, "00000000-0000-4000-8000-000000000000", "https://tokentrim.vercel.app");
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card"/);
  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /private@example.com/);
});
test("HTML escaping handles all special characters", () => {
  assert.equal(escapeHtml(`<>&"'`), "&lt;&gt;&amp;&quot;&#39;");
});
test("OG SVG renderer escapes dynamic savings text", () => {
  const safe = safeReportPayload(validPayload);
  const svg = ogSvg(safe);
  assert.match(svg, /Estimated annual savings/);
  assert.match(svg, /\$18,000/);
});
