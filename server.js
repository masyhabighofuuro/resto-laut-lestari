const fs = require("fs");
const path = require("path");
require("dotenv").config();

const express = require("express");
const midtransClient = require("midtrans-client");

// const { catalogById } = require("./src/catalog.js");
const { buildOrderItems, OrderValidationError } = require("./lib/order-items.js")

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;

const serverKey = process.env.MIDTRANS_SERVER_KEY;
const clientKey = process.env.MIDTRANS_CLIENT_KEY;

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

    const customer_details = {};
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim();
    const phone = String(req.body.phone || "").trim();
    if (name) customer_details.first_name = name;
    if (email) customer_details.email = email;
    if (phone) customer_details.phone = phone;

    const parameter = {
      transaction_details: {
        order_id: `ORDER-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
        gross_amount,
      },
      item_details,
      credit_card: { secure: true },
    };

    if (Object.keys(customer_details).length) {
      parameter.customer_details = customer_details;
    }

    const transaction = await snap.createTransaction(parameter);
    res.json({ token: transaction.token });
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return res.status(400).json({ error: error.message });
    }
    // detail internal hanya masuk log server
    console.error("place-order gagal:", error);
    res.status(500).json({ error: "Gagal membuat token pembayaran." });
  }
});

// app.post("/api/place-order", async (req, res) => {
//   try {
//     const rawItems = req.body.items;
//     const items =
//       typeof rawItems === "string" ? JSON.parse(rawItems) : rawItems;

//     if (!Array.isArray(items) || items.length === 0) {
//       return res.status(400).json({ error: "Data item tidak valid." });
//     }

//     const item_details = items.map(({ id, qty }) => {
//       const product = catalogById.get(Number(id));
//       if (!product) {
//         const err = new Error("Item tidak dikenal.");
//         err.status = 400;
//         throw err;
//       }
//       return {
//         id: String(product.id),
//         name: product.name,
//         price: product.price,
//         quantity: Number(qty),
//       };
//     });

//     const invalidItem = item_details.some(
//       (item) =>
//         !Number.isFinite(item.price) ||
//         item.price < 0 ||
//         !Number.isFinite(item.quantity) ||
//         item.quantity < 1,
//     );

//     if (invalidItem) {
//       return res.status(400).json({ error: "Harga/jumlah item tidak valid." });
//     }

//     const gross_amount = item_details.reduce(
//       (total, item) => total + item.price * item.quantity,
//       0,
//     );

//     const customer_details = {};
//     const name = String(req.body.name || "").trim();
//     const email = String(req.body.email || "").trim();
//     const phone = String(req.body.phone || "").trim();
//     if (name) customer_details.first_name = name;
//     if (email) customer_details.email = email;
//     if (phone) customer_details.phone = phone;

//     const parameter = {
//       transaction_details: {
//         order_id: `ORDER-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
//         gross_amount,
//       },
//       item_details,
//       credit_card: {
//         secure: true,
//       },
//     };

//     if (Object.keys(customer_details).length) {
//       parameter.customer_details = customer_details;
//     }

//     const transaction = await snap.createTransaction(parameter);
//     res.json({ token: transaction.token });
//   } catch (error) {
//     console.error(error.message);
//     res.status(error.status || 500).json({
//       error: error.message || "Gagal membuat token pembayaran.",
//     });
//   }
// });

app.use("/css", express.static(path.join(ROOT, "css")));
app.use("/img", express.static(path.join(ROOT, "img")));
// app.use("/js", express.static(path.join(ROOT, "js")));
app.use("/src", express.static(path.join(ROOT, "src")));

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
