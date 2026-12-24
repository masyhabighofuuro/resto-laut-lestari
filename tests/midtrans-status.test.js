const test = require("node:test");
const assert = require("node:assert/strict");
const {
  mapTransactionStatus,
  isAllowedTransition,
} = require("../lib/midtrans-status.js");

test("capture hanya paid jika fraud accept", () => {
  assert.equal(
    mapTransactionStatus({ transaction_status: "capture", fraud_status: "accept" }),
    "paid",
  );
  assert.equal(
    mapTransactionStatus({ transaction_status: "capture", fraud_status: "challenge" }),
    "pending",
  );
  assert.equal(
    mapTransactionStatus({ transaction_status: "capture", fraud_status: "deny" }),
    "failed",
  );
});

test("mapping status utama", () => {
  assert.equal(mapTransactionStatus({ transaction_status: "settlement" }), "paid");
  assert.equal(mapTransactionStatus({ transaction_status: "pending" }), "pending");
  assert.equal(mapTransactionStatus({ transaction_status: "deny" }), "failed");
  assert.equal(mapTransactionStatus({ transaction_status: "cancel" }), "failed");
  assert.equal(mapTransactionStatus({ transaction_status: "expire" }), "expired");
  assert.equal(mapTransactionStatus({ transaction_status: "refund" }), "refunded");
  assert.equal(mapTransactionStatus({ transaction_status: "entah" }), null);
});

test("transisi tidak boleh mundur", () => {
  assert.equal(isAllowedTransition("pending", "paid"), true);
  assert.equal(isAllowedTransition("paid", "pending"), false);
  assert.equal(isAllowedTransition("paid", "refunded"), true);
  assert.equal(isAllowedTransition("expired", "paid"), false);
  assert.equal(isAllowedTransition("failed", "paid"), false);
});