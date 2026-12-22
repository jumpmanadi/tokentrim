import { consumeRateLimit, json, method, readJson, safeReportPayload, supabase } from "./_lib/config.mjs";

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    if (!(await consumeRateLimit(req, 30, 3600))) return json(res, 429, { error: "Too many report saves. Try again later." });
    const body = req.body && typeof req.body === "object" ? req.body : await readJson(req, 12_000);
    const public_payload = safeReportPayload(body.payload);
    const rows = await supabase("reports?select=id,created_at", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ public_payload }),
    });
    const row = rows?.[0];
    if (!row?.id) throw new Error("Report could not be saved");
    const baseUrl = process.env.APP_BASE_URL || `https://${req.headers.host}`;
    return json(res, 201, {
      id: row.id,
      url: `${baseUrl.replace(/\/$/, "")}/r/${row.id}`,
      createdAt: row.created_at,
    });
  } catch (error) {
    return json(res, 400, { error: error instanceof Error ? error.message : "Report save failed" });
  }
}
