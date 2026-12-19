import { api } from "@/lib/api";
import { formatDateTime, formatPrice } from "@/lib/format";

type Receipt = {
  orderId: string;
  transactionId: string;
  amount: number;
  paidAt: string;
  title: string;
  sellerName: string;
  buyerContact: { name: string; phone: string };
  shippingAddress: string;
};

// Titles and addresses are written by users, so they must never work as HTML.
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

// Saves the receipt of a paid order as a web page that opens on every device and can be printed.
export async function downloadReceipt(orderId: string) {
  const receipt = await api<Receipt>(`/orders/${orderId}/receipt`);
  const rows = {
    Item: receipt.title,
    "Sold by": receipt.sellerName,
    "Paid by": `${receipt.buyerContact.name}, ${receipt.buyerContact.phone}`,
    "Deliver to": receipt.shippingAddress,
    Paid: formatDateTime(receipt.paidAt),
    Method: "Card (Stripe)",
    "Order ID": receipt.orderId,
    "Transaction ID": receipt.transactionId,
    Total: formatPrice(receipt.amount),
  };
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Receipt ${receipt.orderId}</title>
<style>
  body { max-width: 40rem; margin: 2rem auto; padding: 0 1rem; font: 16px/1.5 system-ui, sans-serif; color: #1f2a37 }
  h1 { color: #0f766e }
  table { width: 100%; border-collapse: collapse }
  th, td { padding: .6rem 0; border-top: 1px solid #ddd; text-align: left; vertical-align: top }
  th { width: 9rem; font-weight: normal }
  td { overflow-wrap: anywhere; white-space: pre-line }
  tr:last-child { font-size: 1.25rem; font-weight: bold }
</style>
<h1>Bechedaw</h1>
<h2>Payment receipt</h2>
<table>
${Object.entries(rows)
  .map(([label, value]) => `<tr><th>${label}</th><td>${escapeHtml(value)}</td></tr>`)
  .join("\n")}
</table>
</html>`;

  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `bechedaw-receipt-${orderId}.html`;
  link.click();
  URL.revokeObjectURL(url);
}
