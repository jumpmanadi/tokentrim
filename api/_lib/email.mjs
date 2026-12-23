import { validateEmail } from "./config.mjs";

function addressFrom(value) {
  if (typeof value !== "string") return "";
  const match = value.match(/<([^>]+)>/);
  return (match?.[1] || value).trim().toLowerCase();
}

/**
 * Resend's shared onboarding sender is test-only and can deliver only to the
 * Resend account owner's verified email. Never route a customer's submitted
 * address to that shared sender.
 */
export function resolveEmailDelivery({ from, customerEmail, testRecipient }) {
  const sender = addressFrom(from);
  if (!sender) return { mode: "disabled", canSend: false, to: null };

  if (sender === "onboarding@resend.dev") {
    const owner = typeof testRecipient === "string" ? testRecipient.trim().toLowerCase() : "";
    if (!validateEmail(owner)) {
      return { mode: "test_unconfigured", canSend: false, to: null };
    }
    return { mode: "test", canSend: true, to: owner };
  }

  const customer = typeof customerEmail === "string" ? customerEmail.trim().toLowerCase() : "";
  if (!validateEmail(customer)) {
    return { mode: "live", canSend: false, to: null };
  }
  return { mode: "live", canSend: true, to: customer };
}
