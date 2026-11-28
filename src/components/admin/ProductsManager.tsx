"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Edit3,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { createClient } from "@/lib/supabase/client";
import { formatBs, formatUsd } from "@/lib/bcv";
import { matchesProductQuery } from "@/lib/utils/search";
import { ProductFormModal } from "@/components/admin/ProductFormModal";
import type { Product, StorePlan } from "@/types/database";

interface ProductsManagerProps {
  storeId: string;
  storePlan: StorePlan;
  initialProducts: Product[];
  effectiveRate: number | null;
}

export function ProductsManager({
  storeId,
  storePlan,
  initialProducts,
  effectiveRate,
}: ProductsManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const isFreeLimitReached =
    storePlan === "free" && products.length >= BRAND_CONFIG.freeProductLimit;

  const filtered = useMemo(
    () => products.filter((p) => matchesProductQuery(p, query)),
    [products, query]
  );

  async function toggleAvailability(product: Product) {
    const nextValue = !product.is_available;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, is_available: nextValue } : p
      )
    );

    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_available: nextValue })
      .eq("id", product.id);

    if (error) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_available: !nextValue } : p
        )
      );
    }
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `¿Eliminar "${product.name}" de tu catálogo?`
    );
    if (!confirmed) return;

    const prev = products;
    setProducts((list) => list.filter((p) => p.id !== product.id));

    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setProducts(prev);
    }
  }

  function handleSaved(saved: Product) {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...prev];
    });
    setModalOpen(false);
    setEditingProduct(null);
  }

  return (
    <div className="space-y-4">
      {/* Barra superior de acciones */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900">
              Productos ({products.length}
              {storePlan === "free" ? ` / ${BRAND_CONFIG.freeProductLimit}` : ""})
            </h1>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                storePlan === "pro"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {storePlan === "pro" ? "Plan Pro" : "Plan Free"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Toca el estado para marcar Disponible o Agotado en 1 toque.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/importar"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Importar con IA</span>
          </Link>

          <button
            type="button"
            disabled={isFreeLimitReached}
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>Nuevo producto</span>
          </button>
        </div>
      </div>

      {isFreeLimitReached && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Alcanzaste el límite de <strong>{BRAND_CONFIG.freeProductLimit} productos</strong> del
          Plan Free. Pasa a <strong>Plan Pro</strong> para publicar productos ilimitados.
        </div>
      )}

      {/* Buscador */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, SKU, categoría o atributo..."
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      {/* Lista de productos */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Package className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            {products.length === 0
              ? "Aún no tienes productos cargados."
              : "No hay productos que coincidan con tu búsqueda."}
          </p>
          {products.length === 0 && (
            <p className="mt-1 text-xs text-slate-500">
              Agrega uno manualmente o usa el importador inteligente con IA.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((product) => {
            const attrEntries = Object.entries(product.attributes ?? {});
            return (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Package className="h-5 w-5" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {product.name}
                      </p>
                      {product.sku && (
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                          {product.sku}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {product.category}
                      {attrEntries.length > 0 &&
                        ` · ${attrEntries
                          .slice(0, 3)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" · ")}`}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900">
                      ${formatUsd(Number(product.price_usd))}
                      {effectiveRate && (
                        <span className="ml-2 font-normal text-slate-500">
                          Bs. {formatBs(Number(product.price_usd), effectiveRate)}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(product)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      product.is_available
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-500 border border-slate-200"
                    }`}
                  >
                    {product.is_available ? "Disponible" : "Agotado"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setModalOpen(true);
                    }}
                    aria-label="Editar producto"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    aria-label="Eliminar producto"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <ProductFormModal
          storeId={storeId}
          product={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
