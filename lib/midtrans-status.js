// Status internal yang boleh menjadi tujuan transisi
const ALLOWED_PREVIOUS = {
  paid: ["pending"],
  failed: ["pending"],
  expired: ["pending"],
  refunded: ["paid"],
};

function mapTransactionStatus({ transaction_status, fraud_status }) {
  switch (transaction_status) {
    case "capture":
      // kartu kredit: challenge = masih ditinjau (belum lunas),
      // deny = ditolak bank/penerbit
      if (fraud_status === "accept") return "paid";
      if (fraud_status === "deny") return "failed";
      return "pending";
    case "settlement":
      return "paid";
    case "pending":
      return "pending";
    case "deny":
    case "cancel":
    case "failure":
      return "failed";
    case "expire":
      return "expired";
    case "refund":
    case "partial_refund":
      return "refunded";
    default:
      return null; // status tak dikenal → abaikan
  }
}

function isAllowedTransition(currentStatus, nextStatus) {
  const allowed = ALLOWED_PREVIOUS[nextStatus];
  return Boolean(allowed && allowed.includes(currentStatus));
}

module.exports = { mapTransactionStatus, isAllowedTransition, ALLOWED_PREVIOUS };