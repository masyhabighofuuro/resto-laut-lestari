const fs = require("fs");
const path = require("path");
require("dotenv").config();
const crypto = require("node:crypto");

const express = require("express");
const midtransClient = require("midtrans-client");

const {
  createOrder,
  markOrderFailed,
  findOrderByMidtransId,
  applyNotification,
} = require("./db/orders.js");

const {
  buildOrderItems,
  OrderValidationError,
} = require("./lib/order-items.js");
const { verifySignature } = require("./lib/midtrans-signature.js");
const { checkDatabase } = require("./db/pool.js");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;

const serverKey = process.env.MIDTRANS_SERVER_KEY;
const clientKey = process.env.MIDTRANS_CLIENT_KEY;
const signatureSecretKey =
  process.env.MIDTRANS_SIGNATURE_SECRET_KEY || serverKey;

if (!serverKey || !clientKey) {
  console.error(
    "MIDTRANS_SERVER_KEY dan MIDTRANS_CLIENT_KEY wajib diisi di .env",
  );
  process.exit(1);
}

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey,
});

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

function sendIndex(req, res) {
  const html = fs
    .readFileSync(path.join(ROOT, "index.html"), "utf8")
    .split("%%MIDTRANS_CLIENT_KEY%%")
    .join(clientKey);
  res.type("html").send(html);
}

app.get("/", sendIndex);
app.get("/index.html", sendIndex);

function parseItemsField(rawItems) {
  if (typeof rawItems !== "string") return rawItems;
  try {
    return JSON.parse(rawItems);
  } catch {
    throw new OrderValidationError("Data item tidak valid.");
  }
}

app.post("/api/place-order", async (req, res) => {
  try {
    const items = parseItemsField(req.body.items);
    const { item_details, gross_amount } = buildOrderItems(items);

    const customer = {
      name: String(req.body.name || "").trim(),
      email: String(req.body.email || "").trim(),
      phone: String(req.body.phone || "").trim(),
    };

    const customer_details = {};
    if (customer.name) customer_details.first_name = customer.name;
    if (customer.email) customer_details.email = customer.email;
    if (customer.phone) customer_details.phone = customer.phone;

    const orderId = `ORDER-${crypto.randomUUID()}`;

    // simpan dulu, baru panggil Midtrans
    const order = await createOrder({
      midtransOrderId: orderId,
      grossAmount: gross_amount,
      items: item_details,
      customer,
    });

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount,
      },
      item_details,
      credit_card: { secure: true },
    };

    if (Object.keys(customer_details).length) {
      parameter.customer_details = customer_details;
    }

    // 3. Panggil Midtrans — try/catch dalam hanya untuk ini
    let transaction;
    try {
      transaction = await snap.createTransaction(parameter);
    } catch (error) {
      try {
        await markOrderFailed(order.id);
        // order.id = PK DB, beda dengan orderId Midtrans
      } catch (markError) {
        console.error("Gagal menandai order failed:", markError);
      }
      throw error; // dilempar ke catch LUAR, bukan keluar handler
    }

    res.json({ token: transaction.token, order_id: orderId });
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return res.status(400).json({ error: error.message });
    }
    console.error("place-order gagal:", error);
    res.status(500).json({ error: "Gagal membuat token pembayaran." });
  }
});

app.post("/api/midtrans/notification", async (req, res) => {
  try {
    const notification = req.body;
    if (!notification || typeof notification !== "object") {
      return res.status(400).json({ message: "Payload tidak valid" });
    }

    const required = [
      "order_id",
      "transaction_id",
      "status_code",
      "gross_amount",
      "signature_key",
      "transaction_status",
    ];
    if (
      required.some(
        (key) => notification[key] === undefined || notification[key] === null,
      )
    ) {
      return res.status(400).json({ message: "Payload tidak lengkap" });
    }

    const keys = [signatureSecretKey].filter(Boolean);
    const valid = keys.some((key) => verifySignature(notification, key));

    if (!valid) {
      return res.status(401).json({ message: "Signature tidak valid" });
    }

    const order = await findOrderByMidtransId(notification.order_id);
    if (!order) {
      console.warn("Notifikasi order tak dikenal:", notification.order_id);
      return res.status(200).json({ message: "Diabaikan" });
    }

    const grossAmount = Number(notification.gross_amount);
    if (!Number.isInteger(grossAmount) || grossAmount !== order.gross_amount) {
      console.error("Nominal tidak cocok:", notification.order_id);
      return res.status(409).json({ message: "Nominal tidak cocok" });
    }

    const result = await applyNotification({
      orderId: order.id,
      notification,
      grossAmount,
    });

    return res.status(200).json({ message: "OK", result: result.status });
  } catch (error) {
    // 500 supaya Midtrans mengirim ulang notifikasi
    console.error("Webhook gagal:", error);
    return res.status(500).json({ message: "Gagal memproses notifikasi" });
  }
});

app.use("/css", express.static(path.join(ROOT, "css")));
app.use("/img", express.static(path.join(ROOT, "img")));
app.use("/src", express.static(path.join(ROOT, "src")));
app.get("/lib/catalog.js", (req, res) =>
  res.sendFile(path.join(ROOT, "lib", "catalog.js")),
);

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
    try {
      await checkDatabase();
      console.log("Koneksi PostgreSQL OK");
    } catch (error) {
      console.error("Koneksi PostgreSQL gagal:", error.message);
    }
  });
}

module.exports = { app };
