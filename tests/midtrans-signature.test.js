const test = require("node:test");
const assert = require("node:assert/strict");
const {
  expectedSignature,
  verifySignature,
} = require("../lib/midtrans-signature.js");

const KEY = "SB-Mid-server-test";
const notif = {
  order_id: "ORDER-1",
  status_code: "200",
  gross_amount: "114000.00",
};

test("signature valid lolos", () => {
  const signature_key = expectedSignature(notif, KEY);
  assert.equal(verifySignature({ ...notif, signature_key }, KEY), true);
});

test("perubahan status atau nominal membatalkan signature", () => {
  const signature_key = expectedSignature(notif, KEY);
  assert.equal(
    verifySignature({ ...notif, status_code: "201", signature_key }, KEY),
    false,
  );
  assert.equal(
    verifySignature({ ...notif, gross_amount: "1000.00", signature_key }, KEY),
    false,
  );
});

test("server key salah atau signature kosong ditolak", () => {
  const signature_key = expectedSignature(notif, KEY);
  assert.equal(
    verifySignature({ ...notif, signature_key }, "kunci-lain"),
    false,
  );
  assert.equal(verifySignature({ ...notif, signature_key: "" }, KEY), false);
});
