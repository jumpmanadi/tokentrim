export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

export function formatUsd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
}
export function shareHtml(report, id, baseUrl) {
  const title = `TokenTrim report — ${formatUsd(report.annualSavings)} estimated annual savings`;
  const description = `Estimated monthly spend: ${formatUsd(report.monthlySpend)}. Optimised estimate: ${formatUsd(report.optimisedSpend)}.`;
  const url = `${baseUrl}/r/${encodeURIComponent(id)}`;
  const image = `${baseUrl}/api/og/${encodeURIComponent(id)}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">
<meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(url)}"><meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${escapeHtml(image)}">
<style>body{margin:0;background:#0b1020;color:#e8edf8;font:16px/1.5 system-ui;padding:48px 20px}.wrap{max-width:800px;margin:auto}.card{background:#111a2d;border:1px solid #273650;border-radius:18px;padding:28px}h1{font-size:clamp(32px,6vw,54px);line-height:1.05}.green{color:#7cdbbd}.muted{color:#9eabc2}a{color:#7cdbbd}</style></head><body><main class="wrap"><p class="green">TOKEN TRIM · SHARED REPORT</p><div class="card"><h1>${escapeHtml(formatUsd(report.annualSavings))} <span class="green">estimated yearly savings</span></h1><p class="muted">${escapeHtml(description)}</p><h2>Workload breakdown</h2><ul>${report.lines.map((line) => `<li>${escapeHtml(line.modelId)} — ${escapeHtml(line.task)} — ${Number(line.requests).toLocaleString("en-US")} requests/mo · ${Number(line.inputTokens).toLocaleString("en-US")} input / ${Number(line.outputTokens).toLocaleString("en-US")} output tokens per request — ${escapeHtml(formatUsd(line.monthlyCost))}/month → ${escapeHtml(formatUsd(line.optimisedMonthlyCost))}/month · net ${escapeHtml(formatUsd(line.monthlySavings))}/month<br><span class="muted">${escapeHtml(line.recommendation)}</span></li>`).join("")}</ul><p class="muted">Estimates are illustrative. Check current provider pricing and test quality before changing production traffic.</p><p><a href="/">Analyse your own workload with TokenTrim →</a></p></div></main></body></html>`;
}
export function ogSvg(report) {
  const annual = escapeHtml(formatUsd(report.annualSavings));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#182d4d"/><stop offset="1" stop-color="#0b1020"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><rect x="50" y="50" width="1100" height="530" rx="36" fill="#111a2d" stroke="#344663" stroke-width="2"/><text x="100" y="150" fill="#7cdbbd" font-family="Arial,sans-serif" font-size="34" font-weight="700">TOKEN TRIM · LLM COST OPTIMIZER</text><text x="100" y="300" fill="#e8edf8" font-family="Arial,sans-serif" font-size="42">Estimated annual savings</text><text x="100" y="440" fill="#7cdbbd" font-family="Arial,sans-serif" font-size="112" font-weight="700">${annual}</text><text x="100" y="520" fill="#9eabc2" font-family="Arial,sans-serif" font-size="26">A shareable workload cost analysis</text></svg>`;
}
