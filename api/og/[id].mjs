import { json, method, supabase } from "../_lib/config.mjs";
import { ogSvg } from "../_lib/report.mjs";

export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  const id = String(req.query?.id || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return json(res, 404, { error: "Report not found" });
  try {
    const rows = await supabase(`reports?id=eq.${id}&select=public_payload`);
    if (!rows?.[0]) return json(res, 404, { error: "Report not found" });
    res.statusCode = 200;
    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
    res.end(ogSvg(rows[0].public_payload));
  } catch {
    return json(res, 503, { error: "Image generation is temporarily unavailable" });
  }
}
