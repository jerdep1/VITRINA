export const BRAND_CONFIG = {
  name: "Vitrina",
  tagline: "Convierte tu lista de precios en un catálogo rápido",
  subtitle: "Con conversión automática a Bolívares y pedidos directo a tu WhatsApp.",
  domain: "vitrina-ve.com",
  siteUrl: "https://vitrina-ve.com",
  defaultPrimaryColor: "#065F46",
  accentColor: "#10B981",
  freeProductLimit: 20,
  proFoundingLimit: 50,
  salesWhatsApp: "584241201505",
  proCtaLabel: "Hazte Pro por $10 pago único (Primeros 50)",
  proOfferSubtext:
    "Oferta de lanzamiento: $10 pago único de por vida solo para las primeras 50 personas · Después $5/mes.",
} as const;

export function getProWhatsAppUrl(
  storeName?: string,
  storeSlug?: string,
  isFoundingOpen = true
): string {
  const detail =
    storeName && storeSlug
      ? ` para mi tienda *${storeName}* (/tienda/${storeSlug})`
      : "";
  const offerText = isFoundingOpen
    ? "($10 pago único para las primeras 50 personas, luego $5/mes)"
    : "($5/mes)";
  const message = `Hola, quiero activar el *Plan Pro de ${BRAND_CONFIG.name}* ${offerText}${detail}.`;
  return `https://wa.me/${BRAND_CONFIG.salesWhatsApp}?text=${encodeURIComponent(
    message
  )}`;
}
