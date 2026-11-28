export const STORE_CATEGORIES = [
  "Ropa y Calzado",
  "Tecnología y Electrónica",
  "Alimentos y Bebidas",
  "Ferretería y Construcción",
  "Repuestos y Autopartes",
  "Mayorista / Distribuidora",
  "Salud y Farmacia",
  "Hogar y Variedades",
  "Otro",
] as const;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/**
 * Normaliza números venezolanos al formato internacional requerido por wa.me (584121234567).
 */
export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `58${digits.slice(1)}`;
  }
  if (digits.startsWith("58")) {
    return digits;
  }
  if (digits.length === 10 && digits.startsWith("4")) {
    return `58${digits}`;
  }
  return digits;
}
