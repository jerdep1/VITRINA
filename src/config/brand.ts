export const BRAND_CONFIG = {
  name: "Vitrina",
  tagline: "Convierte tu lista de precios en un catálogo rápido",
  subtitle: "Con conversión automática a Bolívares y pedidos directo a tu WhatsApp.",
  domain: "vitrina.app",
  defaultPrimaryColor: "#065F46",
  accentColor: "#10B981",
  freeProductLimit: 20,
  salesWhatsApp: "584241201505",
  proCtaLabel: "Hazte Pro por $10 pago único (Primeros 50)",
  proOfferSubtext:
    "Oferta de lanzamiento: $10 pago único de por vida solo para las primeras 50 personas · Después $5/mes.",
} as const;

export function getProWhatsAppUrl(storeName?: string, storeSlug?: string): string {
  const detail =
    storeName && storeSlug
      ? ` para mi tienda *${storeName}* (/tienda/${storeSlug})`
      : "";
  const message = `Hola, quiero aprovechar el *Plan Pro de ${BRAND_CONFIG.name}* ($10 pago único para las primeras 50 personas, luego $5/mes)${detail}.`;
  return `https://wa.me/${BRAND_CONFIG.salesWhatsApp}?text=${encodeURIComponent(
    message
  )}`;
}
