const { catalogById } = require("./catalog.js");

const MAX_LINE_ITEMS = 50;
const MAX_QTY_PER_ITEMS = 99;

class OrderValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "OrderValidationError";
    this.status = 400;
  }
}

// Hanya terima angka bulat atau string digit ("2", " 101 ").
// Menolak boolean, array, objek, "1.5", "1e2", NaN, Infinity.
function toInteger(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    return Number(value.trim());
  }
  return null;
}

function buildOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new OrderValidationError("Data item tidak valid!");
  }
  if (rawItems.length > MAX_LINE_ITEMS) {
    throw new OrderValidationError("Jumlah baris item terlalu banyak!");
  }

  // id -> qty, sekaligus menggabungkan duplikat
  const merged = new Map();

  for (const entry of rawItems) {
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      throw new OrderValidationError("Format item tidak valid!");
    }

    const id = toInteger(entry.id);
    if (id === null) {
      throw new OrderValidationError("ID item tidak valid!");
    }

    const product = catalogById.get(id);
    if (!product) {
      throw new OrderValidationError("Item tidak dikenal!");
    }

    const qty = toInteger(entry.qty);
    if (qty === null || qty < 1) {
      throw new OrderValidationError("Jumlah item tidak valid!");
    }

    const totalQty = (merged.get(id) || 0) + qty;
    if (totalQty > MAX_QTY_PER_ITEMS) {
      throw new OrderValidationError(
        `Jumlah maksimal ${MAX_QTY_PER_ITEMS} per item.`,
      );
    }
    merged.set(id, totalQty);
  }

  // name & price SELALU dari katalog, bukan dari entry
  const item_details = [...merged].map(([id, quantity]) => {
    const product = catalogById.get(id);
    return {
      id: String(product.id),
      name: product.name,
      price: product.price,
      quantity,
    };
  });

  const gross_amount = item_details.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return { item_details, gross_amount };
}

module.exports = { buildOrderItems, OrderValidationError}
