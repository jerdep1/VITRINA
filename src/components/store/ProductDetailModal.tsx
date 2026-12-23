"use client";

import { useEffect } from "react";
import { Minus, Package, Plus, ShoppingBag, X } from "lucide-react";
import { formatBs, formatUsd } from "@/lib/bcv";
import type { CurrencyDisplay, Product } from "@/types/database";

interface ProductDetailModalProps {
  product: Product;
  primaryColor: string;
  effectiveRate: number | null;
  currencyDisplay: CurrencyDisplay;
  qty: number;
  onUpdateQty: (productId: string, delta: number) => void;
  onOpenCart: () => void;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  primaryColor,
  effectiveRate,
  currencyDisplay,
  qty,
  onUpdateQty,
  onOpenCart,
  onClose,
}: ProductDetailModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const attrEntries = Object.entries(product.attributes ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && String(value).trim() !== ""
  );
  const priceUsd = Number(product.price_usd);
  const hasWholesale =
    product.wholesale_price_usd !== null &&
    product.wholesale_price_usd !== undefined &&
    product.wholesale_min_qty !== null &&
    product.wholesale_min_qty !== undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera fija con botón cerrar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {product.category}
            </span>
            {product.sku && (
              <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-500">
                {product.sku}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Imagen ampliada */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100 border border-slate-200/70">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-contain bg-white"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-300">
                <Package className="h-14 w-14" />
              </div>
            )}
            {!product.is_available && (
              <span className="absolute left-3 top-3 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold text-white">
                Agotado
              </span>
            )}
          </div>

          {/* Título y precios */}
          <div className="space-y-2">
            <h2
              id="product-detail-title"
              className="text-lg font-extrabold leading-snug text-slate-900 sm:text-xl"
            >
              {product.name}
            </h2>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
              {currencyDisplay !== "bs" && (
                <span
                  className="text-2xl font-extrabold"
                  style={{ color: primaryColor }}
                >
                  ${formatUsd(priceUsd)}
                </span>
              )}
              {effectiveRate && currencyDisplay !== "usd" && (
                <span
                  className={
                    currencyDisplay === "bs"
                      ? "text-2xl font-extrabold text-slate-900"
                      : "text-sm font-semibold text-slate-500"
                  }
                >
                  Bs. {formatBs(priceUsd, effectiveRate)}
                </span>
              )}
            </div>

            {hasWholesale && (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
                <span>
                  Precio al mayor (desde {product.wholesale_min_qty} uds): $
                  {formatUsd(Number(product.wholesale_price_usd))} c/u
                </span>
                {effectiveRate && currencyDisplay !== "usd" && (
                  <span className="font-semibold text-emerald-700">
                    · Bs. {formatBs(Number(product.wholesale_price_usd), effectiveRate)}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Descripción / Especificaciones */}
          {product.description && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Descripción y especificaciones
              </p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {product.description}
              </p>
            </div>
          )}

          {/* Tabla de atributos */}
          {attrEntries.length > 0 && (
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                Ficha técnica
              </div>
              <dl className="divide-y divide-slate-100">
                {attrEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs"
                  >
                    <dt className="font-medium text-slate-500">{key}</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Barra inferior de acción */}
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          {!product.is_available ? (
            <div className="rounded-xl bg-slate-200 py-3 text-center text-xs font-bold text-slate-600">
              Producto agotado temporalmente
            </div>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onUpdateQty(product.id, 1)}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-sm transition-transform active:scale-[0.99] hover:opacity-95"
              style={{ backgroundColor: primaryColor }}
            >
              <Plus className="h-4 w-4" />
              <span>Agregar al pedido</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <button
                  type="button"
                  onClick={() => onUpdateQty(product.id, -1)}
                  aria-label="Restar"
                  className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-6 text-center text-sm font-extrabold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(product.id, 1)}
                  aria-label="Sumar"
                  className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-sm hover:opacity-95"
                style={{ backgroundColor: primaryColor }}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Ver pedido</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
