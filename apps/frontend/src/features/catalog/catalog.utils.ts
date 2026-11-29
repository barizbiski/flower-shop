/** Price in shekels without needless decimals: 180 → "₪180", 179.9 → "₪179.90". */
export function formatPrice(price: number): string {
  const amount = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return `₪${amount}`;
}
