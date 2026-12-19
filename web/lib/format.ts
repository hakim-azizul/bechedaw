// 24500 becomes "BDT 24,500" and 99.5 becomes "BDT 99.50".
export function formatPrice(price: number) {
  return `BDT ${price.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(price) ? 0 : 2 })}`;
}

// 19 Dec 2026, 14:05, in the time of Bangladesh.
export function formatDateTime(date: string) {
  return new Date(date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
}

// 19 December 2026, in the time of Bangladesh wherever the server is.
export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Asia/Dhaka" });
}
