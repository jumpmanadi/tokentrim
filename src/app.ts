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
const aiDescription = document.querySelector<HTMLTextAreaElement>("#ai-description")!;
const aiButton = document.querySelector<HTMLButtonElement>("#ai-extract")!;
const aiStatus = document.querySelector<HTMLElement>("#ai-status")!;
const confirmAiButton = document.querySelector<HTMLButtonElement>("#confirm-ai")!;
let needsReview = false;
const usd = (n: number) => n.toLocaleString("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0,
});
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const providerName = (id: string) =>
  id.startsWith("claude-") ? "Anthropic" :
  id.startsWith("gemini-") ? "Google Gemini" :
  id.startsWith("mistral-") ? "Mistral" :
  id.startsWith("deepseek-") ? "DeepSeek" :
  id.startsWith("openai/") || id.startsWith("qwen/") ? "Groq" :
  id.startsWith("gpt-") ? "OpenAI" : "Unknown provider";
const modelLabel = (id: string) => `${providerName(id)} · ${id}`;

let restoredInferredFields: string[][] = [];
function load(): Line[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [{ ...blank }];
    const stored = JSON.parse(raw);
    // Accept the previous array-only localStorage format and the review-safe format.
    const storedLines = Array.isArray(stored) ? stored : stored.lines;
    if (!Array.isArray(storedLines)) return [{ ...blank }];
    const storedInferred = !Array.isArray(stored) && Array.isArray(stored.inferredFields)
      ? stored.inferredFields : [];
    const withMarkers = storedLines.map((line, index) => ({
      ...line,
      inferred: Array.isArray(storedInferred[index]) ? storedInferred[index] : [],
    }));
    const saved = parseIntake(JSON.stringify({ lines: withMarkers }), ids);
    if (saved.ok) {
      restoredInferredFields = saved.lines.map((line) => line.inferred);
      needsReview = !Array.isArray(stored) && stored.needsReview === true;
      return saved.lines.map(({ inferred: _inferred, ...line }) => line);
    }
  } catch { /* storage is optional */ }
  return [{ ...blank }];
}
let lines = load();
let inferredFields: string[][] = restoredInferredFields;
if (needsReview) confirmAiButton.hidden = false;

const mark = (i: number, field: keyof Line) =>
  inferredFields[i]?.includes(field) ? '<span class="inferred">AI inferred · review</span>' : "";
const select = (i: number, f: keyof Line, label: string, options: string[]) =>
  `<label>${label}${mark(i, f)}<select data-i="${i}" data-f="${f}">${options.map((o) =>
    `<option value="${escapeHtml(o)}"${o === lines[i]![f] ? " selected" : ""}>${escapeHtml(f === "modelId" ? modelLabel(o) : o)}</option>`).join("")}</select></label>`;
const num = (i: number, f: keyof Line, label: string, min: number, max: number, scale = 1) =>
  `<label>${label}${mark(i, f)}<input type="number" inputmode="decimal" data-i="${i}" data-f="${f}" data-scale="${scale}" min="${min}" max="${max}" step="any" value="${Number(lines[i]![f]) * scale}" required></label>`;

function renderForm() {
  form.innerHTML = lines.map((_, i) => `<fieldset><legend>Workload ${i + 1}</legend><div class="grid">
    ${select(i, "modelId", "Current model", ids)}
    ${num(i, "requests", "Requests per month", 1, 1e10)}
    ${num(i, "inputTokens", "Input tokens per request (max 100k)", 1, 100_000)}
    ${num(i, "outputTokens", "Output tokens per request (max 16k)", 0, 16_000)}
    ${select(i, "task", "Task type", ["chat", "classification", "summarisation", "code", "rag", "agentic"])}
    ${select(i, "quality", "Quality requirement", ["frontier", "good-enough", "cheapest"])}
    ${num(i, "prefixShare", "Repeated input (%)", 0, 100, 100)}
    ${num(i, "batchShare", "Can wait 24h (%)", 0, 100, 100)}
    </div>${lines.length > 1 ? `<div class="actions"><button class="secondary" type="button" data-remove="${i}" aria-label="Remove workload ${i + 1}">Remove workload</button></div>` : ""}</fieldset>`).join("");
}

aiButton.addEventListener("click", async () => {
  const description = aiDescription.value.trim();
  if (!description || description.length > 2000) {
    aiStatus.textContent = "Enter a description between 1 and 2,000 characters.";
    return;
  }
  aiButton.disabled = true;
  aiButton.textContent = "Extracting…";
  aiStatus.textContent = "Extracting fields. You will review them before calculating.";
  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "AI intake is unavailable.");
    const parsed = parseIntake(JSON.stringify(data), ids);
    if (!parsed.ok) throw new Error(parsed.error);
    inferredFields = parsed.lines.map((line) => line.inferred);
    lines = parsed.lines.map(({ inferred: _inferred, ...line }) => line);
    needsReview = true;
    confirmAiButton.hidden = false;
    renderForm();
    update();
    aiStatus.textContent = "Review every highlighted field above. No costs are calculated until you confirm.";
    document.querySelector("#form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    aiStatus.textContent = `${error instanceof Error ? error.message : "AI intake failed"} Manual entry is still available.`;
  } finally {
    aiButton.disabled = false;
    aiButton.textContent = "Extract workload with AI";
  }
});

function renderResults() {
  if (needsReview) {
    results.innerHTML = "<h2>Review your extracted workloads</h2><p class=\"muted\">Check the highlighted inferred values in the workload form. Edit any fields that are inaccurate, then select <strong>Confirm reviewed fields and calculate</strong>. No cost calculation is performed before confirmation.</p>";
    return;
  }
  try {
    const reports = lines.map((line) => analyse(line, models));
    const total = (pick: (r: (typeof reports)[number]) => number) => reports.reduce((a, r) => a + pick(r), 0);
    const now = total((r) => r.current);
    const optimised = total((r) => r.optimised);
    const rawSavings = now - optimised;
    const saved = Math.max(0, rawSavings);
    const annualSavings = saved * 12;
    const levers = (["downgrade", "routing", "caching", "batch", "commitment"] as const)
      .map((key) => [key, total((r) => r.savings[key])] as const);
    const verdict = saved > 1000
      ? "<p><strong>High-volume opportunity:</strong> your estimated savings exceed $1,000/month. Save your report and request a Meterline committed-capacity review.</p>"
      : rawSavings < 0
        ? "<p><strong>Quality-preserving recommendation may cost more.</strong> The selected current model does not meet your chosen quality tier, so the engine includes the cost of moving to an eligible model.</p>"
        : saved < 50
          ? "<p><strong>This workload appears relatively efficient.</strong> Estimated savings are below $50/month. You can join the interest list for future price-change alerts for this model stack.</p>"
          : "";
    results.innerHTML = `<h2>Your cost estimate</h2>
      <div class="summary">
        <div class="metric"><small>Current monthly spend</small><strong>${usd(now)}</strong></div>
        <div class="metric"><small>Optimised monthly spend</small><strong>${usd(optimised)}</strong></div>
        <div class="metric"><small>Potential annual savings</small><div class="big">${usd(annualSavings)}</div></div>
      </div>${verdict}
      <h3>Monthly savings by lever</h3>
      ${levers.map(([key, amount]) => `<p><label>${key}: <strong>${usd(amount)}</strong></label><div class="bar" role="img" aria-label="${key} savings ${usd(amount)}"><span style="width:${Math.max(0, Math.min(100, amount / Math.max(saved, 0.01) * 100))}%"></span></div></p>`).join("")}
      ${reports.map((report, i) => {
        const line = lines[i]!;
        const plan = report.recommended.map((part) => `${modelLabel(part.id)} (${Math.round(part.share * 100)}%)`).join(" + ");
        const reason = report.savings.routing > 0
          ? `Routing assumes ${Math.round(ROUTE_SHARE * 100)}% of requests are suitable for a lower-cost model.`
          : report.savings.downgrade < 0 ? "The chosen model tier is above your current model's supported quality tier; this recommendation protects the requested quality."
          : report.savings.downgrade > 0 ? "Lowest estimated cost among the eligible models in the selected quality tier."
          : "No cheaper eligible model was found in the current catalogue.";
        return `<article><h3>Workload ${i + 1}</h3><p><strong>${escapeHtml(modelLabel(line.modelId))}</strong> at ${usd(report.current)}/month → <strong>${escapeHtml(plan)}</strong> at ${usd(report.optimised)}/month</p><p class="muted">${reason}</p>
        <h4>Top model options in selected tier</h4><ul class="options">${report.options.map((id) => {
          const model = models.find((entry) => entry.id === id)!;
          const monthly = analyse({ ...line, modelId: id }, [model]).current;
          return `<li>${escapeHtml(modelLabel(id))} — ${usd(monthly)}/month; provisional tier ${model.tiers[line.task]}/3. Trade-off: validate quality and latency with your own prompts.</li>`;
        }).join("")}</ul></article>`;
      }).join("")}
      <p class="muted"><small>Illustrative estimates. Assumes ${Math.round(CACHE_HIT_RATE * 100)}% cache hit rate, a ${Math.round(ROUTE_SHARE * 100)}% easy-request routing split when applicable, and a hypothetical 20% committed-capacity discount. These are not quotes or guarantees. Some catalogue entries and quality tiers remain provisional; check provider sources before changing production traffic.</small></p>
      <section aria-labelledby="save-title"><h3 id="save-title">Save your report</h3><p class="muted">Your results are shown before asking for an email. The public report contains workload model IDs, usage and savings only; your email and company details stay private.</p>
      <form id="save-report-form"><div class="grid">
        <label>Email address<input id="lead-email" type="email" maxlength="254" required autocomplete="email" placeholder="you@company.com"></label>
        <label>Company name (optional)<input id="lead-company" maxlength="120" autocomplete="organization"></label>
        <label>Role (optional)<input id="lead-role" maxlength="100" placeholder="Engineering lead"></label>
        <label>Monthly LLM spend<select id="lead-spend"><option value="prefer-not-to-say">Prefer not to say</option><option value="under-100">Under $100</option><option value="100-1000">$100–$1,000</option><option value="1000-5000">$1,000–$5,000</option><option value="5000-20000">$5,000–$20,000</option><option value="20000-plus">$20,000+</option></select></label>
      </div>
      ${saved > 1000 ? '<label><input id="lead-contact" type="checkbox" style="width:auto"> I would like Meterline to contact me about a committed-capacity review.</label>' : ""}
      ${saved < 50 && rawSavings >= 0 ? '<label><input id="lead-alert" type="checkbox" style="width:auto"> Add me to the future price-change alert interest list for this model stack (automated alerts are not live yet).</label>' : ""}
      <div class="actions"><button id="save-report" type="submit">Save report and email me the link</button><span id="lead-status" class="muted" role="status" aria-live="polite"></span></div>
      <p id="share-link"></p></form></section>`;
    const saveForm = document.querySelector<HTMLFormElement>("#save-report-form");
    saveForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const saveButton = document.querySelector<HTMLButtonElement>("#save-report")!;
      const status = document.querySelector<HTMLElement>("#lead-status")!;
      const link = document.querySelector<HTMLElement>("#share-link")!;
      saveButton.disabled = true;
      status.textContent = "Saving your report…";
      try {
        const payload = {
          monthlySpend: now,
          optimisedSpend: optimised,
          annualSavings,
          lines: reports.map((report, i) => ({
            modelId: lines[i]!.modelId,
            task: lines[i]!.task,
            requests: lines[i]!.requests,
            inputTokens: lines[i]!.inputTokens,
            outputTokens: lines[i]!.outputTokens,
            monthlyCost: report.current,
            optimisedMonthlyCost: report.optimised,
            monthlySavings: report.current - report.optimised,
            recommendation: report.recommended.map((part) => `${part.id} (${Math.round(part.share * 100)}%)`).join(" + "),
          })),
        };
        const savedResponse = await fetch("/api/reports", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payload }),
        });
        const savedData = await savedResponse.json();
        if (!savedResponse.ok) throw new Error(savedData.error || "Could not save report");
        link.innerHTML = `Shareable report: <a href="${escapeHtml(savedData.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(savedData.url)}</a>`;
        status.textContent = "Report created. Saving your private email details…";
        const leadResponse = await fetch("/api/lead", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reportId: savedData.id,
            email: document.querySelector<HTMLInputElement>("#lead-email")!.value,
            companyName: document.querySelector<HTMLInputElement>("#lead-company")!.value,
            role: document.querySelector<HTMLInputElement>("#lead-role")!.value,
            monthlySpendBand: document.querySelector<HTMLSelectElement>("#lead-spend")!.value,
            wantsContact: Boolean(document.querySelector<HTMLInputElement>("#lead-contact")?.checked),
            wantsPriceAlert: Boolean(document.querySelector<HTMLInputElement>("#lead-alert")?.checked),
          }),
        });
        const leadData = await leadResponse.json();
        if (!leadResponse.ok) throw new Error(leadData.error || "The report was saved, but email details could not be stored.");
        status.textContent = leadData.emailSent
          ? leadData.emailMode === "test"
            ? "Report and lead saved. A Resend test email was sent to your Resend account inbox; customer delivery requires a verified sender domain."
            : "Saved! A copy of the report link has been emailed to you."
          : leadData.emailMode === "test_unconfigured"
            ? "Report saved. Add RESEND_TEST_RECIPIENT with your Resend account email to send a test message to yourself; customer delivery requires a verified sender domain."
            : "Report saved and share link created. Email delivery is not configured yet; use the link above.";
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : "Unable to save report";
      } finally {
        saveButton.disabled = false;
      }
    });
  } catch (error) {
    results.innerHTML = `<p role="alert">Unable to calculate this workload: ${escapeHtml(error instanceof Error ? error.message : "Unknown error")}. Check the inputs and try again.</p>`;
  }
}

confirmAiButton.addEventListener("click", () => {
  needsReview = false;
  confirmAiButton.hidden = true;
  aiStatus.textContent = "Fields confirmed. Your cost analysis is ready.";
  update();
});
function update() {
  try { localStorage.setItem(KEY, JSON.stringify({ lines, inferredFields, needsReview })); } catch { /* local persistence is optional */ }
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
  inferredFields[Number(i)] = (inferredFields[Number(i)] || []).filter((field) => field !== f);
  update();
  renderForm();
});
form.addEventListener("click", (event) => {
  const removeIndex = (event.target as HTMLElement).dataset.remove;
  if (removeIndex === undefined) return;
  lines.splice(Number(removeIndex), 1);
  inferredFields.splice(Number(removeIndex), 1);
  renderForm();
  update();
});
document.querySelector<HTMLButtonElement>("#add")!.addEventListener("click", () => {
  if (lines.length >= 10) return;
  lines.push({ ...blank });
  inferredFields.push([]);
  renderForm();
  update();
});
renderForm();
update();
