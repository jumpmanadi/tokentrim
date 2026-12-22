import { ImageResponse } from "@vercel/og";
import { createElement as h } from "react";
import { json, method, supabase } from "../_lib/config.mjs";
import { formatUsd } from "../_lib/report.mjs";

export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  const id = String(req.query?.id || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return json(res, 404, { error: "Report not found" });
  }
  try {
    const rows = await supabase(`reports?id=eq.${id}&select=public_payload`);
    if (!rows?.[0]) return json(res, 404, { error: "Report not found" });
    const report = rows[0].public_payload;
    const image = new ImageResponse(
      h("div", {
        style: {
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          justifyContent: "space-between", padding: "68px 82px",
          color: "#e8edf8", background: "linear-gradient(135deg,#182d4d,#0b1020)",
          fontFamily: "Arial, sans-serif",
        },
        children: [
          h("div", { style: { color: "#7cdbbd", fontSize: 30, fontWeight: 700 }, children: "TOKEN TRIM · LLM COST OPTIMIZER" }),
          h("div", { style: { display: "flex", flexDirection: "column", gap: 18 }, children: [
            h("div", { style: { fontSize: 39, color: "#e8edf8" }, children: "Estimated annual savings" }),
            h("div", { style: { fontSize: 104, color: "#7cdbbd", fontWeight: 800 }, children: formatUsd(report.annualSavings) }),
            h("div", { style: { fontSize: 24, color: "#aebbd0" }, children: `Current ${formatUsd(report.monthlySpend)}/mo  ·  Optimised ${formatUsd(report.optimisedSpend)}/mo` }),
          ]}),
          h("div", { style: { color: "#9eabc2", fontSize: 22 }, children: "A shareable workload cost analysis · TokenTrim" }),
        ],
      }),
      { width: 1200, height: 630 },
    );
    res.statusCode = 200;
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
    res.end(Buffer.from(await image.arrayBuffer()));
  } catch (error) {
    console.error("OG generation failed", error);
    return json(res, 503, { error: "Image generation is temporarily unavailable" });
  }
}
