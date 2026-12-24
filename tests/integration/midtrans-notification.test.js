require("dotenv").config();

const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Client } = require("pg");

const TEST_SCHEMA = "resto_laut_lestari_integration_test";
const BASE_DATABASE_URL = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

if (!BASE_DATABASE_URL) {
  throw new Error(
    "DATABASE_URL (atau TEST_DATABASE_URL) wajib diisi untuk integration test.",
  );
}

// Semua query aplikasi diarahkan ke schema khusus test agar tabel asli
// di schema public tidak tersentuh.
const testDatabaseUrl = new URL(BASE_DATABASE_URL);
testDatabaseUrl.searchParams.set("options", `-c search_path=${TEST_SCHEMA}`);
process.env.DATABASE_URL = testDatabaseUrl.toString();

// Kunci dummy yang deterministik: integration test tidak memanggil API Midtrans.
process.env.MIDTRANS_IS_PRODUCTION = "false";
process.env.MIDTRANS_SERVER_KEY = "SB-Mid-server-test";
process.env.MIDTRANS_CLIENT_KEY = "SB-Mid-client-test";
process.env.MIDTRANS_SIGNATURE_SECRET_KEY = "SB-Mid-signature-secret-test";

const { app } = require("../../server.js");
const { pool } = require("../../db/pool.js");
const { createOrder } = require("../../db/orders.js");
const { expectedSignature } = require("../../lib/midtrans-signature.js");

const SIGNATURE_SECRET = process.env.MIDTRANS_SIGNATURE_SECRET_KEY;

let server;
let baseUrl;
let setupClient;

function makeNotification(overrides = {}) {
  const payload = {
    order_id: "ORDER-TEST-1",
    transaction_id: "trx-test-1",
    status_code: "200",
    gross_amount: "114000.00",
    transaction_status: "settlement",
    fraud_status: "accept",
    payment_type: "qris",
    ...overrides,
  };
  payload.signature_key = expectedSignature(payload, SIGNATURE_SECRET);
  return payload;
}

async function postNotification(payload) {
  const response = await fetch(`${baseUrl}/api/midtrans/notification`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

async function seedOrder() {
  return createOrder({
    midtransOrderId: "ORDER-TEST-1",
    grossAmount: 114000,
    items: [
      {
        id: "101",
        name: "Paket Hemat Duo",
        price: 57000,
        quantity: 2,
      },
    ],
    customer: {
      name: "Tes Integrasi",
      email: "tes@example.com",
      phone: "0800000000",
    },
  });
}

async function getOrderStatus(orderId) {
  const result = await pool.query(
    "SELECT status FROM orders WHERE id = $1",
    [orderId],
  );
  return result.rows[0]?.status;
}

async function countNotifications(orderId) {
  const result = await pool.query(
    "SELECT count(*)::int AS total FROM payment_notifications WHERE order_id = $1",
    [orderId],
  );
  return result.rows[0].total;
}

before(async () => {
  setupClient = new Client({ connectionString: BASE_DATABASE_URL });
  await setupClient.connect();

  await setupClient.query(`DROP SCHEMA IF EXISTS ${TEST_SCHEMA} CASCADE`);
  await setupClient.query(`CREATE SCHEMA ${TEST_SCHEMA}`);
  await setupClient.query(`SET search_path TO ${TEST_SCHEMA}`);

  const schemaSql = fs.readFileSync(
    path.join(__dirname, "../../db/schema.sql"),
    "utf8",
  );
  await setupClient.query(schemaSql);
  await setupClient.query("RESET search_path");

  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
  await pool.query(
    "TRUNCATE TABLE payment_notifications, order_items, orders RESTART IDENTITY CASCADE",
  );
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await pool.end();

  if (setupClient) {
    await setupClient.query(`DROP SCHEMA IF EXISTS ${TEST_SCHEMA} CASCADE`);
    await setupClient.end();
  }
});

test("settlement valid mengubah order menjadi paid dan mencatat notifikasi", async () => {
  const order = await seedOrder();
  const response = await postNotification(makeNotification());

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { message: "OK", result: "applied" });
  assert.equal(await getOrderStatus(order.id), "paid");

  const notifications = await pool.query(
    `SELECT transaction_id, transaction_status, status_code,
            gross_amount, payload
     FROM payment_notifications WHERE order_id = $1`,
    [order.id],
  );
  assert.equal(notifications.rowCount, 1);
  assert.equal(notifications.rows[0].transaction_id, "trx-test-1");
  assert.equal(notifications.rows[0].transaction_status, "settlement");
  assert.equal(notifications.rows[0].status_code, "200");
  assert.equal(notifications.rows[0].gross_amount, 114000);
  assert.equal(notifications.rows[0].payload.order_id, "ORDER-TEST-1");
});

test("notifikasi duplikat tidak mengubah order dua kali", async () => {
  const order = await seedOrder();
  const payload = makeNotification();

  const first = await postNotification(payload);
  const second = await postNotification(payload);

  assert.equal(first.status, 200);
  assert.deepEqual(first.body, { message: "OK", result: "applied" });
  assert.equal(second.status, 200);
  assert.deepEqual(second.body, { message: "OK", result: "duplicate" });
  assert.equal(await getOrderStatus(order.id), "paid");
  assert.equal(await countNotifications(order.id), 1);
});

test("signature tidak valid ditolak 401 tanpa mengubah order", async () => {
  const order = await seedOrder();
  const payload = makeNotification();
  payload.signature_key = "0".repeat(128);

  const response = await postNotification(payload);

  assert.equal(response.status, 401);
  assert.deepEqual(response.body, { message: "Signature tidak valid" });
  assert.equal(await getOrderStatus(order.id), "pending");
  assert.equal(await countNotifications(order.id), 0);
});

test("payload tidak lengkap ditolak 400", async () => {
  const order = await seedOrder();
  const payload = makeNotification();
  delete payload.status_code;

  const response = await postNotification(payload);

  assert.equal(response.status, 400);
  assert.deepEqual(response.body, { message: "Payload tidak lengkap" });
  assert.equal(await getOrderStatus(order.id), "pending");
  assert.equal(await countNotifications(order.id), 0);
});

test("nominal tidak cocok ditolak 409 meskipun signature valid", async () => {
  const order = await seedOrder();
  const payload = makeNotification({ gross_amount: "1000.00" });

  const response = await postNotification(payload);

  assert.equal(response.status, 409);
  assert.deepEqual(response.body, { message: "Nominal tidak cocok" });
  assert.equal(await getOrderStatus(order.id), "pending");
  assert.equal(await countNotifications(order.id), 0);
});

test("order tidak dikenal dibalas 200 Diabaikan tanpa mencatat notifikasi", async () => {
  const payload = makeNotification({
    order_id: "ORDER-TIDAK-DIKENAL",
    transaction_id: "trx-unknown",
  });

  const response = await postNotification(payload);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { message: "Diabaikan" });
  const total = await pool.query(
    "SELECT count(*)::int AS total FROM payment_notifications",
  );
  assert.equal(total.rows[0].total, 0);
});

test("status expire mengubah order pending menjadi expired", async () => {
  const order = await seedOrder();
  const payload = makeNotification({
    transaction_status: "expire",
    status_code: "407",
  });

  const response = await postNotification(payload);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { message: "OK", result: "applied" });
  assert.equal(await getOrderStatus(order.id), "expired");
});

test("refund setelah paid mengubah order menjadi refunded", async () => {
  const order = await seedOrder();

  const settlement = await postNotification(makeNotification());
  assert.equal(settlement.status, 200);
  assert.equal(await getOrderStatus(order.id), "paid");

  const refund = await postNotification(
    makeNotification({ transaction_status: "refund" }),
  );
  assert.equal(refund.status, 200);
  assert.deepEqual(refund.body, { message: "OK", result: "applied" });
  assert.equal(await getOrderStatus(order.id), "refunded");
  assert.equal(await countNotifications(order.id), 2);
});

test("notifikasi pending yang telat datang tidak menurunkan status paid", async () => {
  const order = await seedOrder();

  await postNotification(makeNotification());
  assert.equal(await getOrderStatus(order.id), "paid");

  const latePending = await postNotification(
    makeNotification({ transaction_status: "pending", status_code: "201" }),
  );

  assert.equal(latePending.status, 200);
  assert.deepEqual(latePending.body, { message: "OK", result: "ignored" });
  assert.equal(await getOrderStatus(order.id), "paid");
});
