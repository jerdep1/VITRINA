"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileSpreadsheet, Sparkles } from "lucide-react";
import * as XLSX from "xlsx";
import { BRAND_CONFIG } from "@/config/brand";
import { createClient } from "@/lib/supabase/client";
import type { PreviewImportItem } from "@/app/api/admin/import-ai/route";
import type { StorePlan } from "@/types/database";

interface AiImporterProps {
  storeId: string;
  storeCategory: string;
  storePlan: StorePlan;
  currentProductCount: number;
}

export function AiImporter({
  storeId,
  storeCategory,
  storePlan,
  currentProductCount,
}: AiImporterProps) {
  const router = useRouter();
  const [rawText, setRawText] = useState("");
  const [detectedSector, setDetectedSector] = useState<string | null>(null);
  const [items, setItems] = useState<PreviewImportItem[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[firstSheet]);
      setRawText(csv);
    } catch {
      setFeedback({
        type: "error",
        text: "No se pudo leer el archivo. Asegúrate de subir un CSV o Excel válido.",
      });
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/import-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText, storeId, storeCategory }),
      });

      const data = (await res.json()) as {
        detectedSector?: string;
        items?: PreviewImportItem[];
        error?: string;
      };

      if (!res.ok || !data.items) {
        throw new Error(data.error || "Error al analizar la lista.");
      }

      setDetectedSector(data.detectedSector ?? null);
      setItems(data.items);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "No se pudo procesar con IA.",
      });
    } finally {
      setAnalyzing(false);
    }
  }

  function updateItem(
    tempId: string,
    patch: Partial<Pick<PreviewImportItem, "selected" | "name" | "price_usd">>
  ) {
    setItems((prev) =>
      prev.map((item) =>
        item.tempId === tempId ? { ...item, ...patch } : item
      )
    );
  }

  async function handleConfirmImport() {
    const toImport = items.filter((i) => i.selected && i.name.trim());
    if (toImport.length === 0) return;

    setSaving(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const rawToCreate = toImport.filter((i) => i.action === "create");

      if (
        storePlan === "free" &&
        currentProductCount + rawToCreate.length > BRAND_CONFIG.freeProductLimit
      ) {
        const remaining = Math.max(
          0,
          BRAND_CONFIG.freeProductLimit - currentProductCount
        );
        setFeedback({
          type: "error",
          text: `Tu Plan Free permite hasta ${BRAND_CONFIG.freeProductLimit} productos (tienes ${currentProductCount}, solo puedes crear ${remaining} nuevos). Desmarca algunos o pasa a Plan Pro.`,
        });
        setSaving(false);
        return;
      }

      const toCreate = rawToCreate.map((i) => ({
          store_id: storeId,
          name: i.name,
          description: i.description,
          price_usd: i.price_usd,
          category: i.category,
          sku: i.sku,
          attributes: i.attributes,
          is_available: true,
        }));

      const toUpdate = toImport.filter(
        (i) => i.action === "update" && i.existingId
      );

      if (toCreate.length > 0) {
        const { error } = await supabase.from("products").insert(toCreate);
        if (error) throw error;
      }

      for (const item of toUpdate) {
        const { error } = await supabase
          .from("products")
          .update({
            name: item.name,
            description: item.description,
            price_usd: item.price_usd,
            category: item.category,
            sku: item.sku,
            attributes: item.attributes,
          })
          .eq("id", item.existingId as string);
        if (error) throw error;
      }

      setFeedback({
        type: "ok",
        text: `Importación lista: ${toCreate.length} creados y ${toUpdate.length} actualizados.`,
      });
      setItems([]);
      setRawText("");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Ocurrió un error al guardar los productos en tu catálogo.",
      });
    } finally {
      setSaving(false);
    }
  }

  const selectedCount = items.filter((i) => i.selected).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900">
          Importador inteligente con IA
        </h1>
        <p className="text-xs text-slate-500">
          Pega una lista de WhatsApp o sube un Excel/CSV. La IA detecta el rubro,
          extrae precios en USD, atributos y evita duplicados por SKU o nombre.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-semibold text-slate-800">
            Lista de productos o archivo
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
            <span>Subir CSV / Excel</span>
            <input
              type="file"
              accept=".csv,.xlsx,.xls,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <textarea
          rows={7}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={`Ejemplo de WhatsApp:\n🔥 Ofertas del día:\n- Franela Oversize Negra (Talla M/L) $12\n- Taladro Percutor DeWalt 20V Ref: DW-20V $85\n- Harina PAN 1kg x 20 unidades (Bulto) $19.50`}
          className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-emerald-600 focus:outline-none"
        />

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={analyzing || rawText.trim().length < 5}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto sm:px-6"
        >
          <Sparkles className="h-4 w-4" />
          <span>{analyzing ? "Analizando con Gemini..." : "Analizar con IA"}</span>
        </button>
      </div>

      {items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Vista previa ({items.length} detectados)
              </h2>
              {detectedSector && (
                <p className="text-xs text-slate-500">
                  Rubro detectado: <span className="font-semibold">{detectedSector}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={saving || selectedCount === 0}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving
                ? "Importando..."
                : `Confirmar e importar (${selectedCount})`}
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item) => {
              const attrText = Object.entries(item.attributes)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ");

              return (
                <div
                  key={item.tempId}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={(e) =>
                      updateItem(item.tempId, { selected: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-700"
                  />

                  <div className="flex-1 min-w-[200px] space-y-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateItem(item.tempId, { name: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.action === "update"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {item.action === "update" ? "Actualizar" : "Nuevo"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.category}
                      {item.sku ? ` · SKU: ${item.sku}` : ""}
                      {attrText ? ` · ${attrText}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-500">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.price_usd}
                      onChange={(e) =>
                        updateItem(item.tempId, {
                          price_usd: Number(e.target.value) || 0,
                        })
                      }
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-sm font-semibold text-right focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
