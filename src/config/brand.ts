export const BRAND_CONFIG = {
  name: "Vitrina",
  tagline: "Convierte tu lista de precios en un catálogo rápido",
  subtitle: "Con conversión automática a Bolívares y pedidos directo a tu WhatsApp.",
  domain: "vitrina.app",
  defaultPrimaryColor: "#065F46",
  accentColor: "#10B981",
  freeProductLimit: 20,
  salesWhatsApp: "584241201505",
  proCtaLabel: "Hazte Pro por $10 · Pago único de por vida",
} as const;

export function getProWhatsAppUrl(storeName?: string, storeSlug?: string): string {
  const detail =
    storeName && storeSlug
      ? ` para mi tienda *${storeName}* (/tienda/${storeSlug})`
      : "";
  const message = `Hola, quiero activar el *Plan Pro de ${BRAND_CONFIG.name}* ($10 pago único de por vida)${detail}.`;
  return `https://wa.me/${BRAND_CONFIG.salesWhatsApp}?text=${encodeURIComponent(
    message
  )}`;
}
