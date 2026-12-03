"use client";

import { useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImageToWebP } from "@/lib/utils/image";
import type { Product, ProductAttributes } from "@/types/database";

interface ProductFormModalProps {
  storeId: string;
  product: Product | null;
  onClose: () => void;
  onSaved: (saved: Product) => void;
}

interface AttributeRow {
  key: string;
  value: string;
}

function toAttributeRows(attrs?: ProductAttributes): AttributeRow[] {
  const entries = Object.entries(attrs ?? {});
  if (entries.length === 0) return [{ key: "", value: "" }];
  return entries.map(([key, value]) => ({ key, value: String(value) }));
}

export function ProductFormModal({
  storeId,
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [priceUsd, setPriceUsd] = useState(
    product ? String(product.price_usd) : ""
  );
  const [wholesalePriceUsd, setWholesalePriceUsd] = useState(
    product?.wholesale_price_usd !== null &&
      product?.wholesale_price_usd !== undefined
      ? String(product.wholesale_price_usd)
      : ""
  );
  const [wholesaleMinQty, setWholesaleMinQty] = useState(
    product?.wholesale_min_qty ? String(product.wholesale_min_qty) : ""
  );
  const [category, setCategory] = useState(product?.category ?? "General");
  const [sku, setSku] = useState(product?.sku ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [imageUrl, setImageUrl] = useState<string | null>(
    product?.image_url ?? null
  );
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [attributes, setAttributes] = useState<AttributeRow[]>(() =>
    toAttributeRows(product?.attributes)
  );

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    try {
      const compressed = await compressImageToWebP(file, 800, 0.8);
      const supabase = createClient();
      const filePath = `${storeId}/products/${Date.now()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from("store-assets")
        .upload(filePath, compressed, {
          contentType: "image/webp",
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("store-assets").getPublicUrl(filePath);

      setImageUrl(publicUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      setError(`No se pudo subir la imagen: ${msg}`);
    } finally {
      setUploadingImage(false);
    }
  }

  function updateAttribute(index: number, field: "key" | "value", val: string) {
    setAttributes((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  }

  function addAttributeRow() {
    setAttributes((prev) => [...prev, { key: "", value: "" }]);
  }

  function removeAttributeRow(index: number) {
    setAttributes((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(priceUsd);
    if (!name.trim()) {
      setError("El nombre del producto es obligatorio.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Ingresa un precio en USD válido.");
      return;
    }

    const parsedWholesalePrice = wholesalePriceUsd.trim()
      ? Number(wholesalePriceUsd)
      : null;
    const parsedWholesaleQty = wholesaleMinQty.trim()
      ? Math.floor(Number(wholesaleMinQty))
      : null;

    if (
      (parsedWholesalePrice !== null && parsedWholesaleQty === null) ||
      (parsedWholesalePrice === null && parsedWholesaleQty !== null)
    ) {
      setError(
        "Para activar precio al mayor debes completar tanto el precio como la cantidad mínima."
      );
      return;
    }
    if (
      parsedWholesalePrice !== null &&
      (!Number.isFinite(parsedWholesalePrice) || parsedWholesalePrice < 0)
    ) {
      setError("Ingresa un precio al mayor válido.");
      return;
    }
    if (
      parsedWholesaleQty !== null &&
      (!Number.isFinite(parsedWholesaleQty) || parsedWholesaleQty < 2)
    ) {
      setError("La cantidad mínima al mayor debe ser de al menos 2 unidades.");
      return;
    }

    const attrsObj: ProductAttributes = {};
    for (const row of attributes) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) {
        attrsObj[k] = v;
      }
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        store_id: storeId,
        name: name.trim(),
        price_usd: Math.round(parsedPrice * 100) / 100,
        wholesale_price_usd:
          parsedWholesalePrice !== null
            ? Math.round(parsedWholesalePrice * 100) / 100
            : null,
        wholesale_min_qty: parsedWholesaleQty,
        category: category.trim() || "General",
        sku: sku.trim() || null,
        description: description.trim() || null,
        image_url: imageUrl,
        is_available: isAvailable,
        attributes: attrsObj,
      };

      if (product) {
        const { data, error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", product.id)
          .select("*")
          .single();

        if (updateError || !data) throw updateError;
        onSaved(data as Product);
      } else {
        const { data, error: insertError } = await supabase
          .from("products")
          .insert(payload)
          .select("*")
          .single();

        if (insertError || !data) throw insertError;
        onSaved(data as Product);
      }
    } catch {
      setError("No se pudo guardar el producto. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            {product ? "Editar producto" : "Nuevo producto"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nombre del producto *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Bombillo LED 12W"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Precio USD *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                placeholder="0.00"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Categoría
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ej. Iluminación"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Precio al mayor opcional */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            <p className="text-xs font-semibold text-slate-800">
              Precio al mayor (opcional)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600">
                  Precio unitario mayor ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={wholesalePriceUsd}
                  onChange={(e) => setWholesalePriceUsd(e.target.value)}
                  placeholder="Ej. 8.50"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600">
                  A partir de (unidades)
                </label>
                <input
                  type="number"
                  step="1"
                  min="2"
                  value={wholesaleMinQty}
                  onChange={(e) => setWholesaleMinQty(e.target.value)}
                  placeholder="Ej. 6"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                SKU / Código (opcional)
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Ej. LED-12W"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-700"
                />
                <span>Disponible</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Descripción (opcional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles breves del producto..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          {/* Imagen opcional */}
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Foto del producto (opcional)
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={name || "Producto"}
                  className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingImage ? "Subiendo..." : "Subir foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Quitar
                </button>
              )}
            </div>
          </div>

          {/* Atributos dinámicos JSONB */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-700">
                Atributos dinámicos (talla, marca, color, modelo, presentación...)
              </label>
              <button
                type="button"
                onClick={addAttributeRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {attributes.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) => updateAttribute(idx, "key", e.target.value)}
                    placeholder="Ej. Marca"
                    className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => updateAttribute(idx, "value", e.target.value)}
                    placeholder="Ej. Philips"
                    className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeAttributeRow(idx)}
                    aria-label="Eliminar atributo"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-2/3 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar producto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
