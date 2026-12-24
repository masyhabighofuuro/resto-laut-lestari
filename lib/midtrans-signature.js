const crypto = require("crypto");

function expectedSignature({ order_id, status_code, gross_amount }, serverKey) {
  return crypto
    .createHash("sha512")
    .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
    .digest("hex");
}

function verifySignature(notification, serverKey) {
  const given = String(notification.signature_key || "");
  const expected = expectedSignature(notification, serverKey);

  // panjang beda → timingSafeEqual akan throw
  if (given.length !== expected.length) return false;

  return crypto.timingSafeEqual(
    Buffer.from(given, "utf8"),
    Buffer.from(expected, "utf8"),
  );
}

module.exports = { verifySignature, expectedSignature };
