"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  FileDown,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Store as StoreIcon,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { formatBs, formatUsd } from "@/lib/bcv";
import { matchesProductQuery } from "@/lib/utils/search";
import { generateDailyCatalogPdf } from "@/lib/utils/pdf";
import type { CartItem } from "@/lib/utils/whatsapp";
import { CartDrawer } from "@/components/store/CartDrawer";
import type { CurrencyDisplay, Product, Store } from "@/types/database";

interface StoreCatalogProps {
  store: Store;
  products: Product[];
  effectiveRate: number | null;
  rateUpdatedAt: string | null;
}

function PriceBlock({
  priceUsd,
  rate,
  currencyDisplay,
  primaryColor,
  compact = false,
}: {
  priceUsd: number;
  rate: number | null;
  currencyDisplay: CurrencyDisplay;
  primaryColor: string;
  compact?: boolean;
}) {
  const showUsd = currencyDisplay === "usd" || currencyDisplay === "both" || !rate;
  const showBs =
    (currencyDisplay === "bs" || currencyDisplay === "both") && rate !== null;

  return (
    <div className={compact ? "text-right" : "mt-2"}>
      {showUsd && (
        <p
          className={`font-extrabold leading-tight ${
            compact ? "text-sm" : "text-base"
          }`}
          style={{ color: primaryColor }}
        >
          ${formatUsd(priceUsd)}
        </p>
      )}
      {showBs && rate && (
        <p
          className={`${
            showUsd
              ? "text-xs text-slate-500"
              : compact
              ? "text-sm font-extrabold"
              : "text-base font-extrabold"
          }`}
          style={!showUsd ? { color: primaryColor } : undefined}
        >
          Bs. {formatBs(priceUsd, rate)}
        </p>
      )}
    </div>
  );
}

export function StoreCatalog({
  store,
  products,
  effectiveRate,
  rateUpdatedAt,
}: StoreCatalogProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [currencyDisplay, setCurrencyDisplay] = useState<CurrencyDisplay>(
    store.currency_display
  );
  const storageKey = `vitrina_cart_${store.slug}`;
  const cartRaw = useSyncExternalStore(
    (onStoreChange) => {
      const handler = () => onStoreChange();
      window.addEventListener("storage", handler);
      window.addEventListener("vitrina-cart-change", handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener("vitrina-cart-change", handler);
      };
    },
    () => {
      try {
        return localStorage.getItem(storageKey) ?? "{}";
      } catch {
        return "{}";
      }
    },
    () => "{}"
  );

  const cartMap = useMemo(() => {
    try {
      return JSON.parse(cartRaw) as Record<string, number>;
    } catch {
      return {};
    }
  }, [cartRaw]);
  const [cartOpen, setCartOpen] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  function saveCartMap(nextMap: Record<string, number>) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextMap));
      window.dispatchEvent(new Event("vitrina-cart-change"));
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }

  function updateCartQty(productId: string, delta: number) {
    const nextQty = (cartMap[productId] ?? 0) + delta;
    const nextMap = { ...cartMap };
    if (nextQty <= 0) {
      delete nextMap[productId];
    } else {
      nextMap[productId] = nextQty;
    }
    saveCartMap(nextMap);
  }

  const cartItems: CartItem[] = useMemo(() => {
    const productById = new Map(products.map((p) => [p.id, p]));
    return Object.entries(cartMap)
      .map(([id, quantity]) => {
        const product = productById.get(id);
        if (!product || !product.is_available || quantity <= 0) return null;
        return { product, quantity };
      })
      .filter((item): item is CartItem => item !== null);
  }, [cartMap, products]);

  const totalItems = cartItems.reduce((acc, i) => acc + i.quantity, 0);
  const totalUsd = cartItems.reduce(
    (acc, i) => acc + Number(i.product.price_usd) * i.quantity,
    0
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "es"));
    return ["Todas", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (
        selectedCategory !== "Todas" &&
        product.category !== selectedCategory
      ) {
        return false;
      }
      return matchesProductQuery(product, query);
    });
  }, [products, selectedCategory, query]);

  async function handleDownloadPdf() {
    setGeneratingPdf(true);
    try {
      await generateDailyCatalogPdf({ store, products });
    } finally {
      setGeneratingPdf(false);
    }
  }

  return (
    <div
      className={`min-h-screen flex flex-col bg-slate-50 text-slate-900 ${
        totalItems > 0 ? "pb-24" : ""
      }`}
      style={{ "--store-primary": store.primary_color } as React.CSSProperties}
    >
      {/* Header del comercio */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 py-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              {store.logo_url ? (
                <img
                  src={store.logo_url}
                  alt={`Logo de ${store.name}`}
                  className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-cover"
                />
              ) : (
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: store.primary_color }}
                >
                  <StoreIcon className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
                  {store.name}
                </h1>
                <p className="truncate text-xs text-slate-500">
                  {store.category}
                  {effectiveRate && (
                    <span className="ml-1.5 font-medium text-slate-700">
                      · Tasa BCV: Bs. {effectiveRate.toFixed(2)}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Botón Lista PDF */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={generatingPdf || products.length === 0}
                title="Descargar Lista PDF del día"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {generatingPdf ? "Generando..." : "PDF del día"}
                </span>
              </button>

              {/* Switch de moneda */}
              <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold">
                {(
                  [
                    { id: "usd", label: "USD" },
                    { id: "bs", label: "Bs" },
                    { id: "both", label: "Ambos" },
                  ] as const
                ).map((opt) => {
                  const active = currencyDisplay === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCurrencyDisplay(opt.id)}
                      disabled={opt.id !== "usd" && !effectiveRate}
                      className={`rounded-lg px-2 py-1 transition-colors disabled:opacity-40 ${
                        active
                          ? "text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                      style={
                        active
                          ? { backgroundColor: store.primary_color }
                          : undefined
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Buscador instantáneo */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto, SKU, marca, talla..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-slate-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Filtro rápido por categoría */}
          {categories.length > 2 && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                    style={
                      active ? { backgroundColor: store.primary_color } : undefined
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Contenido del catálogo */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5">
        {rateUpdatedAt && (
          <p className="mb-3 text-[11px] text-slate-400">
            Tasa BCV referencial actualizada el{" "}
            {new Date(rateUpdatedAt).toLocaleDateString("es-VE")}
          </p>
        )}

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Package className="mx-auto h-9 w-9 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              {products.length === 0
                ? "Este comercio aún no ha publicado productos."
                : "No encontramos productos con esa búsqueda."}
            </p>
          </div>
        ) : store.layout_mode === "grid" ? (
          /* VISTA CUADRÍCULA */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const attrEntries = Object.entries(product.attributes ?? {});
              const qty = cartMap[product.id] ?? 0;

              return (
                <article
                  key={product.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs ${
                    !product.is_available ? "opacity-65" : ""
                  }`}
                >
                  <div>
                    <div className="relative aspect-square w-full bg-slate-100">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                          <Package className="h-10 w-10" />
                        </div>
                      )}

                      {!product.is_available && (
                        <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          Agotado
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {product.category}
                      </p>
                      <h2 className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900">
                        {product.name}
                      </h2>

                      {attrEntries.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {attrEntries.slice(0, 3).map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
                            >
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-3 pb-3 space-y-2.5">
                    <PriceBlock
                      priceUsd={Number(product.price_usd)}
                      rate={effectiveRate}
                      currencyDisplay={currencyDisplay}
                      primaryColor={store.primary_color}
                    />

                    {product.is_available &&
                      (qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          className="w-full rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                          style={{ backgroundColor: store.primary_color }}
                        >
                          Agregar
                        </button>
                      ) : (
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-2 py-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            aria-label="Restar"
                            className="rounded-lg p-1 text-slate-700 hover:bg-slate-200"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            aria-label="Sumar"
                            className="rounded-lg p-1 text-slate-700 hover:bg-slate-200"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* VISTA LISTA COMPACTA */
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {filteredProducts.map((product) => {
              const attrEntries = Object.entries(product.attributes ?? {});
              const qty = cartMap[product.id] ?? 0;

              return (
                <article
                  key={product.id}
                  className={`flex items-center justify-between gap-3 p-3.5 ${
                    !product.is_available ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        loading="lazy"
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="text-sm font-bold text-slate-900">
                          {product.name}
                        </h2>
                        {product.sku && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
                            {product.sku}
                          </span>
                        )}
                        {!product.is_available && (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            Agotado
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.category}
                        {attrEntries.length > 0 &&
                          ` · ${attrEntries
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(" · ")}`}
                      </p>

                      {product.description && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <PriceBlock
                      priceUsd={Number(product.price_usd)}
                      rate={effectiveRate}
                      currencyDisplay={currencyDisplay}
                      primaryColor={store.primary_color}
                      compact
                    />

                    {product.is_available &&
                      (qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          aria-label={`Agregar ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl text-white hover:opacity-95"
                          style={{ backgroundColor: store.primary_color }}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            aria-label="Restar"
                            className="rounded p-0.5 text-slate-700 hover:bg-slate-200"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-4 text-center text-xs font-bold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            aria-label="Sumar"
                            className="rounded p-0.5 text-slate-700 hover:bg-slate-200"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Barra flotante del carrito */}
      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {totalItems} {totalItems === 1 ? "producto" : "productos"} en tu pedido
              </p>
              <p className="text-sm font-extrabold text-slate-900">
                ${formatUsd(totalUsd)}
                {effectiveRate && (
                  <span className="ml-2 text-xs font-semibold text-slate-500">
                    (Bs. {formatBs(totalUsd, effectiveRate)})
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95"
              style={{ backgroundColor: store.primary_color }}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Ver pedido</span>
            </button>
          </div>
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          store={store}
          items={cartItems}
          effectiveRate={effectiveRate}
          onUpdateQty={updateCartQty}
          onClear={() => {
            saveCartMap({});
            setCartOpen(false);
          }}
          onClose={() => setCartOpen(false)}
        />
      )}

      {/* Footer con atribución condicionada a hide_branding */}
      {!store.hide_branding && (
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
          Creado con{" "}
          <Link
            href="/"
            className="font-semibold text-slate-700 hover:underline"
          >
            {BRAND_CONFIG.name}
          </Link>
        </footer>
      )}
    </div>
  );
}
