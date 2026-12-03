"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { formatBs, formatUsd } from "@/lib/bcv";

export interface DemoDraftProduct {
  name: string;
  price_usd: number;
  sku: string | null;
  detail: string | null;
}

const PRESET_LISTS: Record<string, { label: string; text: string }> = {
  ropa: {
    label: "Ropa",
    text: `Franela Oversize Algodón (Talla S/M/L) $12
Jean Cargo Caballero Azul $24.50
Gorra Bordada Negra Ref: GOR-01 $8
Conjunto Deportivo Dama (Colores) $28`,
  },
  repuestos: {
    label: "Repuestos",
    text: `Pastillas de Freno Corolla [PF-COR] $18.50
Filtro de Aceite Universal (Original) $6
Bujías Iridium Set x4 Ref: NGK-04 $22
Aceite Sintético 5W30 (1 Litro) $9.50`,
  },
  alimentos: {
    label: "Bodegón / Víveres",
    text: `Combo Harina PAN x4 unidades $4.20
Aceite de Oliva Extra Virgen (500ml) $8.90
Queso Gouda Importado (1kg) $11.50
Café Molido Gourmet 500g $6.75`,
  },
};

export function parseQuickWhatsappLines(raw: string): DemoDraftProduct[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s•\-*👉🔥✅]+/, "").trim())
    .filter((l) => l.length >= 3);

  const items: DemoDraftProduct[] = [];

  for (const line of lines) {
    // Detectar precio ($12.50, 12.50$, usd 12, ref 12)
    const priceMatch =
      line.match(/\$\s*(\d+(?:[.,]\d{1,2})?)/i) ??
      line.match(/(\d+(?:[.,]\d{1,2})?)\s*\$/i) ??
      line.match(/(?:usd|ref\.?)\s*(\d+(?:[.,]\d{1,2})?)/i) ??
      line.match(/[-–:]\s*(\d+(?:[.,]\d{1,2})?)\s*$/);

    if (!priceMatch) continue;

    const price = Number(priceMatch[1].replace(",", "."));
    if (!Number.isFinite(price) || price <= 0) continue;

    let clean = line.replace(priceMatch[0], " ").trim();

    // Detectar SKU opcional (Ref: XXX o [XXX])
    let sku: string | null = null;
    const bracketSku = clean.match(/\[([A-Za-z0-9_-]{2,20})\]/);
    const refSku = clean.match(/\b(?:ref|cod|sku)[:.\s]+([A-Za-z0-9_-]{2,20})/i);
    if (bracketSku) {
      sku = bracketSku[1];
      clean = clean.replace(bracketSku[0], " ");
    } else if (refSku) {
      sku = refSku[1];
      clean = clean.replace(refSku[0], " ");
    }

    // Detectar detalle entre paréntesis
    let detail: string | null = null;
    const paren = clean.match(/\(([^)]{2,45})\)/);
    if (paren) {
      detail = paren[1].trim();
      clean = clean.replace(paren[0], " ");
    }

    const finalName = clean
      .replace(/[-–:]+$/, "")
      .replace(/\s+/g, " ")
      .trim();

    if (finalName.length >= 2) {
      items.push({
        name: finalName.slice(0, 80),
        price_usd: Math.round(price * 100) / 100,
        sku,
        detail,
      });
    }

    if (items.length >= 20) break;
  }

  return items;
}

export function InteractiveCatalogDemo({
  sampleRate = 932.09,
}: {
  sampleRate?: number;
}) {
  const router = useRouter();
  const [rawText, setRawText] = useState(PRESET_LISTS.ropa.text);
  const [currency, setCurrency] = useState<"both" | "usd" | "bs">("both");
  const [search, setSearch] = useState("");

  const parsedItems = useMemo(
    () => parseQuickWhatsappLines(rawText),
    [rawText]
  );

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return parsedItems;
    return parsedItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.sku && item.sku.toLowerCase().includes(q)) ||
        (item.detail && item.detail.toLowerCase().includes(q))
    );
  }, [parsedItems, search]);

  function handleSaveAndRegister() {
    try {
      if (parsedItems.length > 0) {
        localStorage.setItem(
          "vitrina_demo_draft",
          JSON.stringify(parsedItems)
        );
      }
    } catch {
      // Ignorar si localStorage está bloqueado
    }
    router.push("/registro");
  }

  return (
    <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-14">
      <div className="mx-auto max-w-5xl px-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46]">
            <Sparkles className="h-3.5 w-3.5 text-[#059669]" />
            Prueba instantánea sin registrarte
          </span>
          <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
            Pega unas líneas de tu lista de WhatsApp y míralo en vivo
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Escribe o pega productos con su precio en dólares (ej.{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-slate-800 border border-slate-200">
              Camisa Negra $15
            </code>
            ) y si te gusta cómo queda, guárdalo directo en tu tienda gratis.
          </p>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          {/* Editor en vivo */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="demoInput"
                  className="text-xs font-bold uppercase tracking-wide text-slate-500"
                >
                  Tu texto de WhatsApp
                </label>
                <div className="flex gap-1">
                  {Object.entries(PRESET_LISTS).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRawText(preset.text)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                id="demoInput"
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Pega aquí tus productos con precios en $..."
                className="mt-2.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] p-3 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <p className="text-[11px] text-slate-500">
              Detectados:{" "}
              <strong className="text-slate-800">
                {parsedItems.length}{" "}
                {parsedItems.length === 1 ? "producto" : "productos"}
              </strong>{" "}
              listos para publicar.
            </p>
          </div>

          {/* Vista previa viva */}
          <div className="lg:col-span-7 rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Vista previa de tu catálogo
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    Conversión automática · Tasa ref. Bs. {sampleRate.toFixed(2)}
                  </p>
                </div>

                <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold">
                  {(
                    [
                      { id: "usd", label: "USD" },
                      { id: "bs", label: "Bs" },
                      { id: "both", label: "Ambos" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCurrency(opt.id)}
                      className={`rounded-lg px-2.5 py-1 transition-colors ${
                        currency === opt.id
                          ? "bg-[#065F46] text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Probar buscador en tus productos..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
              </div>

              {visibleItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
                  Escribe al menos una línea con nombre y precio en dólares (ej.{" "}
                  <strong>Producto $10</strong>).
                </div>
              ) : (
                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                  {visibleItems.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                            {item.name}
                          </p>
                          {item.sku && (
                            <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-500 border border-slate-200">
                              {item.sku}
                            </span>
                          )}
                        </div>
                        {item.detail && (
                          <p className="truncate text-[11px] text-slate-500">
                            {item.detail}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-right tabular-nums">
                        {(currency === "usd" || currency === "both") && (
                          <p className="text-sm font-extrabold text-[#065F46]">
                            ${formatUsd(item.price_usd)}
                          </p>
                        )}
                        {(currency === "bs" || currency === "both") && (
                          <p
                            className={
                              currency === "both"
                                ? "text-[11px] text-slate-500"
                                : "text-sm font-extrabold text-[#065F46]"
                            }
                          >
                            Bs. {formatBs(item.price_usd, sampleRate)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveAndRegister}
              disabled={parsedItems.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#059669] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#047857] disabled:opacity-50"
            >
              <span>Guardar este catálogo y sacar mi enlace gratis</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
