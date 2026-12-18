// 24500 becomes "BDT 24,500" and 99.5 becomes "BDT 99.50".
export function formatPrice(price: number) {
  return `BDT ${price.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(price) ? 0 : 2 })}`;
}
