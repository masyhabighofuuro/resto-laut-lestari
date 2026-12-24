const test = require("node:test");
const assert = require("node:assert/strict");
const { buildOrderItems } = require("../lib/order-items.js");

test("harga diambil dari katalog, bukan dari request", () => {
  const { item_details, gross_amount } = buildOrderItems([
    { id: 101, qty: 2, price: 1000, name: "Palsu" },
  ]);
  assert.equal(item_details[0].name, "Paket Hemat Duo");
  assert.equal(item_details[0].price, 57000);
  assert.equal(gross_amount, 114000);
});

test("qty tidak sah ditolak", () => {
  for (const qty of [0, -1, 1.5, null, true, "abc", undefined]) {
    assert.throws(() => buildOrderItems([{ id: 101, qty }]));
  }
});

test("id tidak dikenal ditolak", () => {
  assert.throws(() => buildOrderItems([{ id: 9999, qty: 1 }]));
});

test("duplikat digabung dan batas qty berlaku setelah merge", () => {
  const { item_details } = buildOrderItems([
    { id: 101, qty: 2 },
    { id: 101, qty: 3 },
  ]);
  assert.equal(item_details.length, 1);
  assert.equal(item_details[0].quantity, 5);
  assert.throws(() =>
    buildOrderItems([
      { id: 101, qty: 60 },
      { id: 101, qty: 60 },
    ]),
  );
});

test("bentuk tidak sah ditolak", () => {
  for (const input of [null, undefined, [], {}, [null], ["101"]]) {
    assert.throws(() => buildOrderItems(input));
  }
});