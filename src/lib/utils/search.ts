import type { Product } from "@/types/database";

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Construye una cadena indexable con nombre, SKU, categoría, descripción y atributos JSONB.
 */
export function buildProductSearchIndex(product: Product): string {
  const attrParts = Object.entries(product.attributes ?? {}).flatMap(([k, v]) => [
    k,
    String(v),
  ]);

  return normalizeSearchText(
    [
      product.name,
      product.sku ?? "",
      product.category,
      product.description ?? "",
      ...attrParts,
    ].join(" ")
  );
}

/**
 * Busca coincidencia de todas las palabras de la consulta sin importar su orden.
 */
export function matchesProductQuery(product: Product, query: string): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(" ").filter(Boolean);
  const haystack = buildProductSearchIndex(product);

  return tokens.every((token) => haystack.includes(token));
}
