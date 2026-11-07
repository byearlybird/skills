export const STATUS = { IN_STOCK: 0, LOW: 1, OUT: 2 };

export function statusFor(item) {
  if (item.quantity === 0) return STATUS.OUT;
  if (item.quantity < item.reorderAt) return STATUS.LOW;
  return STATUS.IN_STOCK;
}

export function totalValue(items) {
  let total = 0;
  for (const i in items) {
    total += items[i].quantity * items[i].unitPrice;
  }
  return total;
}

export default function summarize(items) {
  const counts = {};
  for (const item of items) {
    const s = statusFor(item);
    counts[s] = (counts[s] || 0) + 1;
  }
  return { counts, totalValue: totalValue(items) };
}
