import { formatBs, formatUsd } from "@/lib/bcv";
import type { Product, Store } from "@/types/database";

export interface CartItem {
  product: Product;
  quantity: number;
}

export function buildWhatsAppOrderUrl({
  store,
  items,
  effectiveRate,
  customerNote,
}: {
  store: Store;
  items: CartItem[];
  effectiveRate: number | null;
  customerNote?: string;
}): string {
  const totalUsd = items.reduce(
    (acc, item) => acc + Number(item.product.price_usd) * item.quantity,
    0
  );

  const lines: string[] = [
    `Hola *${store.name}*, quiero hacer el siguiente pedido:`,
    "",
  ];

  items.forEach((item, index) => {
    const subtotal = Number(item.product.price_usd) * item.quantity;
    const skuPart = item.product.sku ? ` (${item.product.sku})` : "";
    lines.push(
      `${index + 1}. *${item.quantity}x* ${item.product.name}${skuPart} — $${formatUsd(
        subtotal
      )}`
    );
  });

  lines.push("");
  lines.push(`*Total USD:* $${formatUsd(totalUsd)}`);

  if (effectiveRate) {
    lines.push(`*Total Bs:* Bs. ${formatBs(totalUsd, effectiveRate)}`);
    lines.push(`_Tasa del día aplicada: Bs. ${effectiveRate.toFixed(2)}_`);
  }

  if (customerNote?.trim()) {
    lines.push("");
    lines.push(`*Nota:* ${customerNote.trim()}`);
  }

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${store.whatsapp_number}?text=${text}`;
}
