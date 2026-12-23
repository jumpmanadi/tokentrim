import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveEmailDelivery } from "./_lib/email.mjs";

test("Resend shared test sender delivers only to configured account inbox", () => {
  const result = resolveEmailDelivery({
    from: "onboarding@resend.dev",
    customerEmail: "customer@example.com",
    testRecipient: "owner@example.com",
  });
  assert.deepEqual(result, { mode: "test", canSend: true, to: "owner@example.com" });
});
test("Resend test mode cannot accidentally send to the customer", () => {
  const result = resolveEmailDelivery({
    from: "TokenTrim <onboarding@resend.dev>",
    customerEmail: "customer@example.com",
    testRecipient: "owner@example.com",
  });
  assert.notEqual(result.to, "customer@example.com");
  assert.equal(result.mode, "test");
});
test("Resend test mode fails closed when owner recipient is missing or invalid", () => {
  assert.deepEqual(
    resolveEmailDelivery({ from: "onboarding@resend.dev", customerEmail: "customer@example.com" }),
    { mode: "test_unconfigured", canSend: false, to: null },
  );
  assert.equal(resolveEmailDelivery({
    from: "onboarding@resend.dev",
    customerEmail: "customer@example.com",
    testRecipient: "not-an-email",
  }).canSend, false);
});
test("verified custom sender routes mail to the customer's submitted address", () => {
  const result = resolveEmailDelivery({
    from: "TokenTrim <reports@example.com>",
    customerEmail: "customer@example.com",
    testRecipient: "owner@example.com",
  });
  assert.deepEqual(result, { mode: "live", canSend: true, to: "customer@example.com" });
});
test("missing sender disables email without affecting report saving", () => {
  assert.deepEqual(
    resolveEmailDelivery({ customerEmail: "customer@example.com", testRecipient: "owner@example.com" }),
    { mode: "disabled", canSend: false, to: null },
  );
});
