import { analyse, CACHE_HIT_RATE, ROUTE_SHARE, type Line } from "./engine.ts";
import { models } from "./models.ts";
import { parseIntake } from "./intake.ts";

const KEY = "tokentrim-lines";
const ids = models.map((m) => m.id);
const blank: Line = {
  modelId: ids[0]!, requests: 40000, inputTokens: 2000, outputTokens: 300,
  task: "chat", quality: "good-enough", prefixShare: 0.5, batchShare: 0,
};
const form = document.querySelector<HTMLFormElement>("#form")!;
const results = document.querySelector<HTMLElement>("#results")!;
const usd = (n: number) => n.toLocaleString("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0,
});
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function load(): Line[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [{ ...blank }];
    const saved = parseIntake(JSON.stringify({ lines: JSON.parse(raw) }), ids);
    if (saved.ok) return saved.lines.map(({ inferred: _inferred, ...line }) => line);
  } catch { /* storage is optional */ }
  return [{ ...blank }];
}
let lines = load();

const select = (i: number, f: keyof Line, label: string, options: string[]) =>
  `<label>${label}<select data-i="${i}" data-f="${f}">${options.map((o) =>
    `<option value="${escapeHtml(o)}"${o === lines[i]![f] ? " selected" : ""}>${escapeHtml(o)}</option>`).join("")}</select></label>`;
const num = (i: number, f: keyof Line, label: string, min: number, max: number, scale = 1) =>
  `<label>${label}<input type="number" inputmode="decimal" data-i="${i}" data-f="${f}" data-scale="${scale}" min="${min}" max="${max}" step="any" value="${Number(lines[i]![f]) * scale}" required></label>`;

function renderForm() {
  form.innerHTML = lines.map((_, i) => `<fieldset><legend>Workload ${i + 1}</legend><div class="grid">
    ${select(i, "modelId", "Current model", ids)}
    ${num(i, "requests", "Requests per month", 1, 1e10)}
    ${num(i, "inputTokens", "Input tokens per request", 1, 2e6)}
    ${num(i, "outputTokens", "Output tokens per request", 0, 2e5)}
    ${select(i, "task", "Task type", ["chat", "classification", "summarisation", "code", "rag", "agentic"])}
    ${select(i, "quality", "Quality requirement", ["frontier", "good-enough", "cheapest"])}
    ${num(i, "prefixShare", "Repeated input (%)", 0, 100, 100)}
    ${num(i, "batchShare", "Can wait 24h (%)", 0, 100, 100)}
    </div>${lines.length > 1 ? `<div class="actions"><button class="secondary" type="button" data-remove="${i}" aria-label="Remove workload ${i + 1}">Remove workload</button></div>` : ""}</fieldset>`).join("");
}

function renderResults() {
  try {
    const reports = lines.map((line) => analyse(line, models));
    const total = (pick: (r: (typeof reports)[number]) => number) => reports.reduce((a, r) => a + pick(r), 0);
    const now = total((r) => r.current);
    const optimised = total((r) => r.optimised);
    const saved = Math.max(0, now - optimised);
    const levers = (["downgrade", "routing", "caching", "batch", "commitment"] as const)
      .map((key) => [key, total((r) => r.savings[key])] as const);
    const ownSavings = saved - total((r) => r.savings.commitment);
    const verdict = ownSavings < 50
      ? "<p><strong>Your workload appears relatively efficient.</strong> The estimated savings from changes before committed capacity are below $50/month.</p>"
      : saved > 1000
        ? "<p><strong>Potential high-volume opportunity.</strong> Meterline's hypothetical committed-capacity discount is included as a separate lever.</p>"
        : "";
    results.innerHTML = `<h2>Your cost estimate</h2>
      <div class="summary">
        <div class="metric"><small>Current monthly spend</small><strong>${usd(now)}</strong></div>
        <div class="metric"><small>Optimised monthly spend</small><strong>${usd(optimised)}</strong></div>
        <div class="metric"><small>Potential annual savings</small><div class="big">${usd(saved * 12)}</div></div>
      </div>${verdict}
      <h3>Monthly savings by lever</h3>
      ${levers.map(([key, amount]) => `<p><label>${key}: <strong>${usd(amount)}</strong></label><div class="bar" role="img" aria-label="${key} savings ${usd(amount)}"><span style="width:${Math.max(0, Math.min(100, amount / Math.max(saved, 0.01) * 100))}%"></span></div></p>`).join("")}
      ${reports.map((report, i) => {
        const line = lines[i]!;
        const plan = report.recommended.map((part) => `${escapeHtml(part.id)} (${Math.round(part.share * 100)}%)`).join(" + ");
        const reason = report.savings.routing > 0
          ? `Routing assumes ${Math.round(ROUTE_SHARE * 100)}% of requests are suitable for a lower-cost model.`
          : report.savings.downgrade > 0 ? "Lowest estimated cost among the eligible models in the selected quality tier."
          : "No cheaper eligible model was found in the current catalogue.";
        return `<article><h3>Workload ${i + 1}</h3><p><strong>${escapeHtml(line.modelId)}</strong> at ${usd(report.current)}/month → <strong>${plan}</strong> at ${usd(report.optimised)}/month</p><p class="muted">${reason}</p>
        <h4>Top model options in selected tier</h4><ul class="options">${report.options.map((id) => {
          const model = models.find((entry) => entry.id === id)!;
          const monthly = analyse({ ...line, modelId: id }, [model]).current;
          return `<li>${escapeHtml(id)} — ${usd(monthly)}/month; tier ${model.tiers[line.task]}/3</li>`;
        }).join("")}</ul></article>`;
      }).join("")}
      <p class="muted"><small>Illustrative estimate only. Assumes ${Math.round(CACHE_HIT_RATE * 100)}% cache hit rate and a 20% committed-capacity discount. These assumptions are not a quote or guarantee. Model prices and tier placements are provisional; verify provider pricing and evaluate your own prompts before changing production traffic.</small></p>`;
  } catch (error) {
    results.innerHTML = `<p role="alert">Unable to calculate this workload: ${escapeHtml(error instanceof Error ? error.message : "Unknown error")}. Check the inputs and try again.</p>`;
  }
}

function update() {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* local persistence is optional */ }
  renderResults();
}
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("change", (event) => {
  const el = event.target as HTMLInputElement;
  const { i, f, scale } = el.dataset;
  if (i === undefined || !f) return;
  let value: string | number = el.value;
  if (el.type === "number") {
    const n = Number(el.value);
    if (!Number.isFinite(n) || n < Number(el.min) || n > Number(el.max)) {
      el.setCustomValidity("Enter a number within the permitted range.");
      el.reportValidity();
      return;
    }
    el.setCustomValidity("");
    value = scale ? n / Number(scale) : n;
  }
  lines[Number(i)] = { ...lines[Number(i)]!, [f]: value } as Line;
  update();
});
form.addEventListener("click", (event) => {
  const removeIndex = (event.target as HTMLElement).dataset.remove;
  if (removeIndex === undefined) return;
  lines.splice(Number(removeIndex), 1);
  renderForm();
  update();
});
document.querySelector<HTMLButtonElement>("#add")!.addEventListener("click", () => {
  if (lines.length >= 10) return;
  lines.push({ ...blank });
  renderForm();
  update();
});
renderForm();
update();
