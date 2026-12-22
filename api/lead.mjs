import { consumeRateLimit, json, method, readJson, supabase, validateEmail } from "./_lib/config.mjs";

const allowedSpendBands = ["under-100", "100-1000", "1000-5000", "5000-20000", "20000-plus", "prefer-not-to-say"];
const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : null;

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    if (!(await consumeRateLimit(req, 5, 3600))) return json(res, 429, { error: "Too many lead submissions. Try again later." });
    const body = req.body && typeof req.body === "object" ? req.body : await readJson(req, 4000);
    const email = String(body.email || "").trim().toLowerCase();
    const reportId = String(body.reportId || "");
    if (!validateEmail(email)) return json(res, 400, { error: "Enter a valid email address." });
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reportId)) return json(res, 400, { error: "Invalid report reference." });
    const spend = body.monthlySpendBand || "prefer-not-to-say";
    if (!allowedSpendBands.includes(spend)) return json(res, 400, { error: "Invalid monthly spend range." });
    const reports = await supabase(`reports?id=eq.${reportId}&select=id`);
    if (!reports?.[0]) return json(res, 404, { error: "Report not found." });

    const leads = await supabase("leads?select=id", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        report_id: reportId,
        email,
        company_name: clean(body.companyName, 120),
        role: clean(body.role, 100),
        monthly_spend_band: spend,
        wants_contact: body.wantsContact === true,
        wants_price_alert: body.wantsPriceAlert === true,
      }),
    });
    const base = (process.env.APP_BASE_URL || `https://${req.headers.host}`).replace(/\/$/, "");
    const reportUrl = `${base}/r/${reportId}`;
    let emailSent = false;
    if (process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
      const mail = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL,
          to: [email],
          subject: "Your TokenTrim cost report",
          html: `<p>Your TokenTrim report is ready.</p><p><a href="${reportUrl}">View your shareable report</a></p><p>Estimates are illustrative; verify pricing and quality before changing production traffic.</p>`,
          text: `Your TokenTrim report is ready: ${reportUrl}`,
        }),
      });
      emailSent = mail.ok;
      if (!mail.ok) console.error("Resend delivery failed", mail.status, (await mail.text()).slice(0, 250));
    }
    return json(res, 201, { saved: Boolean(leads?.[0]?.id), emailSent, reportUrl });
  } catch (error) {
    console.error("Lead capture failed", error);
    return json(res, 503, { error: "Unable to save this lead right now. Your report can still be shared using its report link." });
  }
}
