const { pool, withTransaction } = require("./pool.js");
const { mapTransactionStatus, ALLOWED_PREVIOUS } = require("../lib/midtrans-status.js");

async function createOrder({ midtransOrderId, grossAmount, items, customer }) {
  return withTransaction(async (client) => {
    const result = await client.query(
      `INSERT INTO orders
         (midtrans_order_id, gross_amount, customer_name, customer_email, customer_phone)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, midtrans_order_id, gross_amount, status`,
      [
        midtransOrderId,
        grossAmount,
        customer.name || null,
        customer.email || null,
        customer.phone || null,
      ],
    );

    const order = result.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, product_name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, Number(item.id), item.name, item.price, item.quantity],
      );
    }
    return order;
  });
}

async function markOrderFailed(orderId) {
  await pool.query(
    `UPDATE orders SET status = 'failed' WHERE id = $1 AND status = 'pending'`,
    [orderId],
  );
}

async function findOrderByMidtransId(midtransOrderId) {
  const result = await pool.query(
    `SELECT id, midtrans_order_id, gross_amount, status
     FROM orders WHERE midtrans_order_id = $1`,
    [midtransOrderId],
  );
  return result.rows[0] || null;
}

async function applyNotification({ orderId, notification, grossAmount }) {
  const nextStatus = mapTransactionStatus(notification);
  if (!nextStatus) {
    console.warn(
      "Status transaksi tak dikenal diabaikan:",
      notification.transaction_status,
      notification.order_id,
    );
    return { status: "ignored" };
  }

  return withTransaction(async (client) => {
    // Lapis 1: dedupe notifikasi identik
    const inserted = await client.query(
      `INSERT INTO payment_notifications
         (order_id, transaction_id, transaction_status, status_code,
          gross_amount, signature_key, payload)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (order_id, transaction_id, transaction_status) DO NOTHING
       RETURNING id`,
      [
        orderId,
        notification.transaction_id,
        notification.transaction_status,
        notification.status_code,
        grossAmount,
        notification.signature_key,
        notification,
      ],
    );

    if (inserted.rowCount === 0) {
      return { status: "duplicate" };
    }

    // Lapis 2: state machine, hanya update kalau transisi diizinkan
    const allowed = ALLOWED_PREVIOUS[nextStatus] || [];
    const updated = await client.query(
      `UPDATE orders SET status = $1
       WHERE id = $2 AND status = ANY($3::text[])
       RETURNING status`,
      [nextStatus, orderId, allowed],
    );

    if (updated.rowCount === 0) {
      return { status: "ignored" };
    }

    return { status: "applied", orderStatus: updated.rows[0].status };
  });
}

module.exports = {
  createOrder,
  markOrderFailed,
  findOrderByMidtransId,
  applyNotification,
};