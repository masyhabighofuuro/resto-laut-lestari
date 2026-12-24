require("dotenv").config();
const { expectedSignature } = require("../lib/midtrans-signature.js");

const args = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const badSignature = process.argv.includes("--bad");

const [
  orderId,
  grossAmount = "114000.00",
  transactionStatus = "settlement",
  transactionId = "trx-test-1",
] = args;

if (!orderId) {
  console.error(
    "Pemakaian: node scripts/send-test-notification.js <order_id> [gross_amount] [status] [transaction_id] [--bad]",
  );
  process.exit(1);
}

const payload = {
  order_id: orderId,
  transaction_id: transactionId,
  status_code: "200",
  gross_amount: grossAmount,
  transaction_status: transactionStatus,
  fraud_status: "accept",
};

const signingKey = process.env.MIDTRANS_SIGNATURE_SECRET_KEY;

if (!signingKey) {
  throw new Error("MIDTRANS_SIGNATURE_SECRET_KEY belum diisi di .env");
}

payload.signature_key = badSignature
  ? "0".repeat(128)
  : expectedSignature(payload, signingKey);

fetch("http://localhost:3000/api/midtrans/notification", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
})
  .then(async (response) => {
    console.log(response.status, await response.text());
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
