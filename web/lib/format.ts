// 24500 becomes "BDT 24,500". The only place that knows the currency on the website (Q-32).
export function formatPrice(price: number) {
  return `BDT ${price.toLocaleString("en-US")}`;
}
