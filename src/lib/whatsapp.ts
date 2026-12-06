import type { Watch } from "@/types/watch";

export interface BagLineItem {
  watch: Watch;
  quantity: number;
  selectedColor?: string;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits || "919876543210";
}

export function buildSingleWatchWhatsAppUrl(
  whatsappNumber: string,
  watch: Watch,
  selectedColor?: string,
  productUrl?: string
): string {
  const cleanPhone = sanitizeWhatsAppNumber(whatsappNumber);
  const colorLine = selectedColor ? `\n• Color / Strap: ${selectedColor}` : "";
  const urlLine = productUrl ? `\n• Product Link: ${productUrl}` : "";

  const text = `Hello SuperTimes! I would like to order this watch:

• Watch: ${watch.title}
• Brand: ${watch.brand}
• SKU: ${watch.sku}
• Price: ${formatINR(watch.price)}${colorLine}${urlLine}

Please confirm availability & delivery/pickup details.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function buildBagWhatsAppUrl(
  whatsappNumber: string,
  items: BagLineItem[]
): string {
  const cleanPhone = sanitizeWhatsAppNumber(whatsappNumber);
  if (items.length === 0) {
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      "Hello SuperTimes! I would like to inquire about Titan, Sonata & Fastrack watches."
    )}`;
  }

  const lines = items.map((item, idx) => {
    const colorText = item.selectedColor ? ` (${item.selectedColor})` : "";
    return `${idx + 1}. ${item.watch.brand} — ${item.watch.title}${colorText}\n   SKU: ${item.watch.sku} | Qty: ${item.quantity} | ${formatINR(item.watch.price * item.quantity)}`;
  });

  const total = items.reduce(
    (sum, item) => sum + item.watch.price * item.quantity,
    0
  );

  const text = `Hello SuperTimes! I would like to order the following watches:\n\n${lines.join(
    "\n\n"
  )}\n\nEstimated Total: ${formatINR(total)}\n\nPlease confirm stock and order confirmation.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}
