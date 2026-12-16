import { formatBs, formatUsd } from "@/lib/bcv";
import type { Product, Store, StorePaymentMethods } from "@/types/database";

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryMethod = "pickup" | "delivery";
export type PaymentMethod =
  | "pago_movil"
  | "efectivo_usd"
  | "zelle"
  | "usdt"
  | "punto";

export const PAYMENT_METHODS: Array<{
  id: PaymentMethod;
  label: string;
  isFx: boolean;
}> = [
  { id: "pago_movil", label: "Pago Móvil (Bs)", isFx: false },
  { id: "efectivo_usd", label: "Efectivo USD", isFx: true },
  { id: "zelle", label: "Zelle", isFx: true },
  { id: "usdt", label: "Binance Pay", isFx: true },
  { id: "punto", label: "Punto / Otro", isFx: false },
];

export function getConfiguredPaymentMethods(
  paymentMethods?: StorePaymentMethods | null
): Array<{ id: PaymentMethod; label: string; isFx: boolean }> {
  if (!paymentMethods) return [];

  const active: Array<{ id: PaymentMethod; label: string; isFx: boolean }> = [];
  if (paymentMethods.pago_movil?.enabled) {
    active.push({ id: "pago_movil", label: "Pago Móvil", isFx: false });
  }
  if (paymentMethods.zelle?.enabled) {
    active.push({ id: "zelle", label: "Zelle", isFx: true });
  }
  if (paymentMethods.binance?.enabled) {
    active.push({ id: "usdt", label: "Binance Pay", isFx: true });
  }
  if (paymentMethods.cash_usd?.enabled) {
    active.push({ id: "efectivo_usd", label: "Efectivo / Divisas", isFx: true });
  }
  return active;
}

export function getEffectiveUnitPrice(
  product: Product,
  quantity: number
): { unitPrice: number; isWholesale: boolean } {
  const minQty = Number(product.wholesale_min_qty);
  const wPrice =
    product.wholesale_price_usd !== null &&
    product.wholesale_price_usd !== undefined
      ? Number(product.wholesale_price_usd)
      : null;

  if (
    wPrice !== null &&
    Number.isFinite(wPrice) &&
    wPrice >= 0 &&
    Number.isFinite(minQty) &&
    minQty >= 2 &&
    quantity >= minQty
  ) {
    return { unitPrice: wPrice, isWholesale: true };
  }

  return { unitPrice: Number(product.price_usd), isWholesale: false };
}

export function calculateOrderTotals({
  items,
  fxDiscountPercent,
  paymentMethod,
}: {
  items: CartItem[];
  fxDiscountPercent: number;
  paymentMethod: PaymentMethod;
}) {
  const subtotalUsd = items.reduce((acc, item) => {
    const { unitPrice } = getEffectiveUnitPrice(item.product, item.quantity);
    return acc + unitPrice * item.quantity;
  }, 0);

  const methodInfo = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
  const applyFxDiscount =
    Boolean(methodInfo?.isFx) && Number(fxDiscountPercent) > 0;
  const discountPercent = applyFxDiscount ? Number(fxDiscountPercent) : 0;
  const discountUsd =
    Math.round(subtotalUsd * (discountPercent / 100) * 100) / 100;
  const finalUsd = Math.max(
    0,
    Math.round((subtotalUsd - discountUsd) * 100) / 100
  );

  return {
    subtotalUsd,
    discountPercent,
    discountUsd,
    finalUsd,
    isFxPayment: Boolean(methodInfo?.isFx),
    paymentLabel: methodInfo?.label ?? "Pago Móvil (Bs)",
  };
}

export function buildWhatsAppOrderUrl({
  store,
  items,
  effectiveRate,
  customerName,
  deliveryMethod,
  deliveryAddress,
  paymentMethod,
  customerNote,
}: {
  store: Store;
  items: CartItem[];
  effectiveRate: number | null;
  customerName?: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string;
  paymentMethod: PaymentMethod;
  customerNote?: string;
}): string {
  const totals = calculateOrderTotals({
    items,
    fxDiscountPercent: store.fx_discount_percent ?? 0,
    paymentMethod,
  });

  const lines: string[] = [
    `Hola *${store.name}*, quiero hacer el siguiente pedido:`,
    "",
  ];

  items.forEach((item, index) => {
    const { unitPrice, isWholesale } = getEffectiveUnitPrice(
      item.product,
      item.quantity
    );
    const subtotal = unitPrice * item.quantity;
    const skuPart = item.product.sku ? ` (${item.product.sku})` : "";
    const wholesaleTag = isWholesale ? " _[Mayor]_" : "";
    lines.push(
      `${index + 1}. *${item.quantity}x* ${item.product.name}${skuPart}${wholesaleTag} — $${formatUsd(
        subtotal
      )}`
    );
  });

  lines.push("");
  if (totals.discountUsd > 0) {
    lines.push(`Subtotal: $${formatUsd(totals.subtotalUsd)}`);
    lines.push(
      `Descuento divisas (-${totals.discountPercent}%): -$${formatUsd(
        totals.discountUsd
      )}`
    );
  }
  lines.push(`*Total USD:* $${formatUsd(totals.finalUsd)}`);

  if (effectiveRate && !totals.isFxPayment) {
    lines.push(
      `*Total Bs:* Bs. ${formatBs(totals.finalUsd, effectiveRate)}`
    );
    lines.push(`_Tasa del día aplicada: Bs. ${effectiveRate.toFixed(2)}_`);
  }

  lines.push("");
  if (customerName?.trim()) {
    lines.push(`*Cliente:* ${customerName.trim()}`);
  }
  lines.push(
    `*Entrega:* ${
      deliveryMethod === "delivery" ? "Delivery" : "Retiro en tienda"
    }`
  );
  if (deliveryMethod === "delivery" && deliveryAddress?.trim()) {
    lines.push(`*Dirección / Zona:* ${deliveryAddress.trim()}`);
  }
  const configuredMethods = getConfiguredPaymentMethods(store.payment_methods);
  const configuredLabel = configuredMethods.find((m) => m.id === paymentMethod)?.label;

  if (configuredMethods.length > 0 && configuredLabel) {
    const amountSuffix =
      paymentMethod === "pago_movil" && effectiveRate
        ? ` (Bs. ${formatBs(totals.finalUsd, effectiveRate)})`
        : ` ($${formatUsd(totals.finalUsd)})`;
    lines.push(`*Método de pago elegido:* ${configuredLabel}${amountSuffix}`);
  } else {
    lines.push(`*Método de pago:* ${totals.paymentLabel}`);
  }

  if (customerNote?.trim()) {
    lines.push(`*Nota:* ${customerNote.trim()}`);
  }

  if (
    configuredMethods.length > 0 &&
    (paymentMethod === "pago_movil" ||
      paymentMethod === "zelle" ||
      paymentMethod === "usdt")
  ) {
    lines.push("");
    lines.push("Adjunto mi comprobante por aquí 👇");
  }

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${store.whatsapp_number}?text=${text}`;
}
