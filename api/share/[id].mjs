import { json, method, supabase } from "../_lib/config.mjs";
import { shareHtml } from "../_lib/report.mjs";

export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  const id = String(req.query?.id || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return json(res, 404, { error: "Report not found" });
  try {
    const rows = await supabase(`reports?id=eq.${id}&select=id,public_payload`);
    if (!rows?.[0]) return json(res, 404, { error: "Report not found" });
    const base = process.env.APP_BASE_URL || `https://${req.headers.host}`;
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.end(shareHtml(rows[0].public_payload, id, base.replace(/\/$/, "")));
  } catch {
    return json(res, 503, { error: "Report is temporarily unavailable" });
  }
}
