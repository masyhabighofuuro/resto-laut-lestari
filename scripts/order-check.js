require("dotenv").config();
const { createOrder, findOrderByMidtransId } = require("../db/orders.js");
const { pool } = require("../db/pool.js");

(async () => {
  const order = await createOrder({
    midtransOrderId: `ORDER-TEST-${Date.now()}`,
    grossAmount: 114000,
    items: [
      { id: "101", name: "Paket Hemat Duo", price: 57000, quantity: 2 },
    ],
    customer: { name: "Tes", email: "tes@example.com", phone: "0800" },
  });

  console.log("created:", order);

  const found = await findOrderByMidtransId(order.midtrans_order_id);
  console.log("found:", found);

  await pool.end();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});