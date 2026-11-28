import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { normalizeSearchText } from "@/lib/utils/search";
import type { Product, ProductAttributes } from "@/types/database";

interface GeminiExtractedItem {
  name: string;
  description?: string;
  price_usd: number;
  category: string;
  sku?: string;
  attributes?: { key: string; value: string }[];
}

interface GeminiResponsePayload {
  detected_sector: string;
  items: GeminiExtractedItem[];
}

export interface PreviewImportItem {
  tempId: string;
  selected: boolean;
  action: "create" | "update";
  existingId: string | null;
  name: string;
  description: string | null;
  price_usd: number;
  category: string;
  sku: string | null;
  attributes: ProductAttributes;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta configurar GEMINI_API_KEY en el servidor." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sesión requerida." }, { status: 401 });
  }

  const body = (await request.json()) as {
    rawText?: string;
    storeId?: string;
    storeCategory?: string;
  };

  const rawText = body.rawText?.trim() ?? "";
  if (rawText.length < 5) {
    return NextResponse.json(
      { error: "Pega una lista de precios o sube un archivo válido." },
      { status: 400 }
    );
  }

  const { data: store } = await supabase
    .from("stores")
    .select("id, category")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!store) {
    return NextResponse.json(
      { error: "No se encontró una tienda asociada." },
      { status: 404 }
    );
  }

  const { data: existingProducts } = await supabase
    .from("products")
    .select("id, name, sku")
    .eq("store_id", store.id);

  const prompt = `Eres un experto en estructurar listas de precios de comercios en Venezuela (ropa, tecnología, alimentos, ferretería, repuestos, mayoristas, etc.).
Rubro declarado del comercio: "${body.storeCategory || store.category}".

Analiza el siguiente texto (puede provenir de un mensaje de WhatsApp, CSV o Excel) y extrae TODOS los productos con sus precios en USD y atributos dinámicos relevantes (talla, marca, color, modelo, presentación, voltaje, medida, etc.).
Reglas:
- Si el precio viene en dólares ($25, 25$, USD 25, ref 25), colócalo en price_usd como número decimal. Si no tiene precio claro, usa 0.
- Asigna una categoría corta y clara en español a cada producto.
- Si hay código/referencia/SKU, inclúyelo en sku.
- Extrae detalles variables como pares clave-valor en attributes.

TEXTO A PROCESAR:
${rawText.slice(0, 25000)}`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                detected_sector: { type: "STRING" },
                items: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      name: { type: "STRING" },
                      description: { type: "STRING" },
                      price_usd: { type: "NUMBER" },
                      category: { type: "STRING" },
                      sku: { type: "STRING" },
                      attributes: {
                        type: "ARRAY",
                        items: {
                          type: "OBJECT",
                          properties: {
                            key: { type: "STRING" },
                            value: { type: "STRING" },
                          },
                          required: ["key", "value"],
                        },
                      },
                    },
                    required: ["name", "price_usd", "category"],
                  },
                },
              },
              required: ["detected_sector", "items"],
            },
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        { error: `Error al consultar Gemini API: ${errText.slice(0, 160)}` },
        { status: 502 }
      );
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawJsonText =
      geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = JSON.parse(rawJsonText) as GeminiResponsePayload;

    const existingList = (existingProducts ?? []) as Pick<
      Product,
      "id" | "name" | "sku"
    >[];

    const bySku = new Map<string, string>();
    const byName = new Map<string, string>();
    for (const p of existingList) {
      if (p.sku) bySku.set(normalizeSearchText(p.sku), p.id);
      byName.set(normalizeSearchText(p.name), p.id);
    }

    const previewItems: PreviewImportItem[] = (parsed.items ?? []).map(
      (item, idx) => {
        const cleanSku = item.sku?.trim() || null;
        const cleanName = item.name.trim();
        const matchedId =
          (cleanSku ? bySku.get(normalizeSearchText(cleanSku)) : undefined) ??
          byName.get(normalizeSearchText(cleanName)) ??
          null;

        const attrs: ProductAttributes = {};
        for (const a of item.attributes ?? []) {
          if (a.key?.trim() && a.value?.trim()) {
            attrs[a.key.trim()] = a.value.trim();
          }
        }

        return {
          tempId: `ai-${idx}-${Date.now()}`,
          selected: true,
          action: matchedId ? "update" : "create",
          existingId: matchedId,
          name: cleanName,
          description: item.description?.trim() || null,
          price_usd: Math.max(0, Math.round((Number(item.price_usd) || 0) * 100) / 100),
          category: item.category?.trim() || "General",
          sku: cleanSku,
          attributes: attrs,
        };
      }
    );

    return NextResponse.json({
      detectedSector: parsed.detected_sector,
      items: previewItems,
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo interpretar la respuesta de la IA. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
