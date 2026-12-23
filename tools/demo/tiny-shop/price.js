// tiny-shop: add up a basket and apply a discount code.

export function total(items) {
  let sum = 0;
  for (const item of items) sum += item.price * item.qty;
  return sum;
}

export function applyCode(amount, code) {
  if (code === 'SAVE10') return amount * 0.9;
  return amount;
}
