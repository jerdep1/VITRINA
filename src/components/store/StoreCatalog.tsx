"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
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
import {
  getEffectiveUnitPrice,
  type CartItem,
} from "@/lib/utils/whatsapp";
import { CartDrawer } from "@/components/store/CartDrawer";
import { ProductDetailModal } from "@/components/store/ProductDetailModal";
import type {
  CardStyle,
  CurrencyDisplay,
  HeaderStyle,
  Product,
  Store,
} from "@/types/database";

interface StoreCatalogProps {
  store: Store;
  products: Product[];
  effectiveRate: number | null;
  rateUpdatedAt: string | null;
}

function getCardClasses(style: CardStyle): {
  card: string;
  imageWrap: string;
  button: string;
} {
  switch (style) {
    case "minimal":
      return {
        card: "rounded-xl bg-white shadow-xs ring-1 ring-slate-200/70 transition-shadow hover:shadow-md",
        imageWrap: "rounded-t-xl",
        button: "rounded-lg",
      };
    case "pill":
      return {
        card: "rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/60 transition-transform hover:-translate-y-0.5",
        imageWrap: "rounded-t-3xl",
        button: "rounded-full",
      };
    case "rounded":
    default:
      return {
        card: "rounded-2xl bg-white border border-slate-200/90 shadow-xs transition-shadow hover:shadow-md",
        imageWrap: "rounded-t-2xl",
        button: "rounded-xl",
      };
  }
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
    <div className={compact ? "text-right" : "mt-1.5"}>
      {showUsd && (
        <p
          className={`font-extrabold leading-tight tabular-nums ${
            compact ? "text-sm" : "text-base"
          }`}
          style={{ color: primaryColor }}
        >
          ${formatUsd(priceUsd)}
        </p>
      )}
      {showBs && rate && (
        <p
          className={`tabular-nums ${
            showUsd
              ? "text-[11px] text-slate-500"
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
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const headerStyle: HeaderStyle = store.header_style ?? "clean";
  const cardStyle: CardStyle = store.card_style ?? "rounded";
  const cardTheme = getCardClasses(cardStyle);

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
  const totalUsd = cartItems.reduce((acc, i) => {
    const { unitPrice } = getEffectiveUnitPrice(i.product, i.quantity);
    return acc + unitPrice * i.quantity;
  }, 0);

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

  // Métrica ligera: 1 visita por pestaña/sesión
  useEffect(() => {
    try {
      const seenKey = `vitrina_viewed_${store.id}`;
      if (sessionStorage.getItem(seenKey)) return;
      sessionStorage.setItem(seenKey, "1");
      fetch("/api/metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: store.id, type: "view" }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Ignorar si sessionStorage está restringido
    }
  }, [store.id]);

  // Métrica ligera: búsquedas sin resultados con debounce de 1.5s
  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 3 || products.length === 0 || filteredProducts.length > 0) {
      return;
    }

    const timer = setTimeout(() => {
      try {
        const missKey = `vitrina_miss_${store.id}_${clean.toLowerCase()}`;
        if (sessionStorage.getItem(missKey)) return;
        sessionStorage.setItem(missKey, "1");
        fetch("/api/metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            storeId: store.id,
            type: "missed_search",
            term: clean,
          }),
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Ignorar errores de red o almacenamiento
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [query, products.length, filteredProducts.length, store.id]);

  async function handleDownloadPdf() {
    setGeneratingPdf(true);
    try {
      await generateDailyCatalogPdf({ store, products });
    } finally {
      setGeneratingPdf(false);
    }
  }

  const isGradientHeader = headerStyle === "gradient";
  const isTintedHeader = headerStyle === "tinted";
  const showRateBadge = store.show_rate_badge ?? true;

  return (
    <div
      className={`min-h-screen flex flex-col bg-slate-50 text-slate-900 ${
        totalItems > 0 ? "pb-36" : "pb-14"
      }`}
      style={{ "--store-primary": store.primary_color } as React.CSSProperties}
    >
      {/* Cabecera personalizable */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur ${
          isGradientHeader
            ? "border-transparent text-white"
            : "border-slate-200/80 bg-white/95"
        }`}
        style={
          isGradientHeader
            ? {
                background: `linear-gradient(135deg, ${store.primary_color}, #0f172a)`,
              }
            : isTintedHeader
            ? {
                backgroundColor: `color-mix(in srgb, ${store.primary_color} 8%, white)`,
              }
            : undefined
        }
      >
        <div className="mx-auto max-w-4xl px-4 py-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              {store.logo_url ? (
                <img
                  src={store.logo_url}
                  alt={`Logo de ${store.name}`}
                  className={`h-11 w-11 shrink-0 object-cover ${
                    cardStyle === "pill" ? "rounded-full" : "rounded-xl"
                  } ${
                    isGradientHeader
                      ? "ring-2 ring-white/40"
                      : "border border-slate-200"
                  }`}
                />
              ) : (
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center ${
                    cardStyle === "pill" ? "rounded-full" : "rounded-xl"
                  } ${
                    isGradientHeader
                      ? "bg-white/15 text-white"
                      : "text-white"
                  }`}
                  style={
                    !isGradientHeader
                      ? { backgroundColor: store.primary_color }
                      : undefined
                  }
                >
                  <StoreIcon className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <h1
                  className={`truncate text-base font-extrabold sm:text-lg ${
                    isGradientHeader ? "text-white" : "text-slate-900"
                  }`}
                >
                  {store.name}
                </h1>
                <p
                  className={`truncate text-xs ${
                    isGradientHeader ? "text-white/80" : "text-slate-500"
                  }`}
                >
                  {store.category}
                  {effectiveRate && showRateBadge && (
                    <span
                      className={`ml-1.5 font-semibold tabular-nums ${
                        isGradientHeader ? "text-white" : "text-slate-700"
                      }`}
                    >
                      · Tasa: Bs. {effectiveRate.toFixed(2)}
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
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                  cardTheme.button
                } ${
                  isGradientHeader
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <FileDown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {generatingPdf ? "Generando..." : "PDF"}
                </span>
              </button>

              {/* Switch de moneda */}
              <div
                className={`flex p-0.5 text-[11px] font-semibold ${
                  cardStyle === "pill" ? "rounded-full" : "rounded-xl"
                } ${
                  isGradientHeader
                    ? "bg-white/15"
                    : "border border-slate-200 bg-slate-100"
                }`}
              >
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
                      className={`px-2 py-1 transition-colors disabled:opacity-40 ${
                        cardStyle === "pill" ? "rounded-full" : "rounded-lg"
                      } ${
                        active
                          ? isGradientHeader
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-white shadow-xs"
                          : isGradientHeader
                          ? "text-white/80 hover:text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                      style={
                        active && !isGradientHeader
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

          {(store.banner_text || Number(store.fx_discount_percent ?? 0) > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {Number(store.fx_discount_percent ?? 0) > 0 && (
                <span
                  className={`inline-flex items-center rounded-xl px-2.5 py-1 text-xs font-bold ${
                    isGradientHeader
                      ? "bg-white text-slate-900"
                      : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  -{Number(store.fx_discount_percent)}% pagando en divisas
                </span>
              )}
              {store.banner_text && (
                <p
                  className={`rounded-xl px-3 py-1 text-xs font-medium ${
                    isGradientHeader
                      ? "bg-white/15 text-white"
                      : "bg-slate-100/90 text-slate-700"
                  }`}
                >
                  {store.banner_text}
                </p>
              )}
            </div>
          )}

          {/* Buscador instantáneo */}
          <div className="relative">
            <Search
              className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                isGradientHeader ? "text-white/70" : "text-slate-400"
              }`}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto, SKU, marca, talla..."
              className={`w-full py-2.5 pl-10 pr-4 text-sm focus:outline-none ${
                cardStyle === "pill" ? "rounded-full" : "rounded-xl"
              } ${
                isGradientHeader
                  ? "bg-white/15 text-white placeholder:text-white/70 focus:bg-white/25"
                  : "border border-slate-200 bg-slate-50 text-slate-900 focus:border-slate-400 focus:bg-white"
              }`}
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
                    className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? isGradientHeader
                          ? "bg-white text-slate-900"
                          : "text-white"
                        : isGradientHeader
                        ? "bg-white/15 text-white/90 hover:bg-white/25"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                    style={
                      active && !isGradientHeader
                        ? { backgroundColor: store.primary_color }
                        : undefined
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
        {rateUpdatedAt && showRateBadge && (
          <p className="mb-3 text-[11px] text-slate-400">
            Tasa referencial actualizada el{" "}
            {new Date(rateUpdatedAt).toLocaleDateString("es-VE")}
          </p>
        )}

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Package className="mx-auto h-9 w-9 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              {products.length === 0
                ? "Este comercio aún no ha publicado productos."
                : "No encontramos productos con esa búsqueda."}
            </p>
          </div>
        ) : store.layout_mode === "grid" ? (
          /* VISTA CUADRÍCULA */
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const attrEntries = Object.entries(product.attributes ?? {});
              const qty = cartMap[product.id] ?? 0;

              return (
                <article
                  key={product.id}
                  className={`flex flex-col justify-between overflow-hidden ${
                    cardTheme.card
                  } ${!product.is_available ? "opacity-60" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="w-full text-left cursor-pointer focus:outline-none group"
                  >
                    <div
                      className={`relative aspect-square w-full overflow-hidden bg-slate-100 ${cardTheme.imageWrap}`}
                    >
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                          <Package className="h-10 w-10" />
                        </div>
                      )}

                      {!product.is_available && (
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-slate-900/85 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          Agotado
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 pb-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {product.category}
                      </p>
                      <h2 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline">
                        {product.name}
                      </h2>

                      {attrEntries.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {attrEntries.slice(0, 3).map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="px-3.5 pb-3.5 space-y-2.5">
                    <div>
                      <PriceBlock
                        priceUsd={Number(product.price_usd)}
                        rate={effectiveRate}
                        currencyDisplay={currencyDisplay}
                        primaryColor={store.primary_color}
                      />
                      {product.wholesale_price_usd !== null &&
                        product.wholesale_price_usd !== undefined &&
                        product.wholesale_min_qty !== null &&
                        product.wholesale_min_qty !== undefined && (
                          <p className="mt-1 inline-block rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 tabular-nums">
                            Mayor (≥{product.wholesale_min_qty}): $
                            {formatUsd(Number(product.wholesale_price_usd))}
                          </p>
                        )}
                    </div>

                    {product.is_available &&
                      (qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          className={`w-full py-2 text-xs font-bold text-white transition-transform active:scale-[0.98] hover:opacity-95 ${cardTheme.button}`}
                          style={{ backgroundColor: store.primary_color }}
                        >
                          Agregar
                        </button>
                      ) : (
                        <div
                          className={`flex items-center justify-between border border-slate-200 bg-slate-50 px-2 py-1 ${cardTheme.button}`}
                        >
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            aria-label="Restar"
                            className="rounded-lg p-1 text-slate-700 hover:bg-slate-200"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-bold tabular-nums">{qty}</span>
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
          <div className="space-y-2">
            {filteredProducts.map((product) => {
              const attrEntries = Object.entries(product.attributes ?? {});
              const qty = cartMap[product.id] ?? 0;

              return (
                <article
                  key={product.id}
                  className={`flex items-center justify-between gap-3 p-3.5 ${
                    cardTheme.card
                  } ${!product.is_available ? "opacity-60" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="flex flex-1 items-center gap-3 min-w-0 text-left cursor-pointer focus:outline-none group"
                  >
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        loading="lazy"
                        className={`h-13 w-13 shrink-0 border border-slate-200 object-cover ${
                          cardStyle === "pill" ? "rounded-2xl" : "rounded-xl"
                        }`}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="text-sm font-bold text-slate-900 group-hover:underline">
                          {product.name}
                        </h2>
                        {product.sku && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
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

                      {product.wholesale_price_usd !== null &&
                        product.wholesale_price_usd !== undefined &&
                        product.wholesale_min_qty !== null &&
                        product.wholesale_min_qty !== undefined && (
                          <p className="mt-1 inline-block rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 tabular-nums">
                            Mayor (≥{product.wholesale_min_qty} uds): $
                            {formatUsd(Number(product.wholesale_price_usd))}
                          </p>
                        )}

                      {product.description && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </button>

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
                          className={`flex h-9 w-9 items-center justify-center text-white transition-transform active:scale-95 hover:opacity-95 ${cardTheme.button}`}
                          style={{ backgroundColor: store.primary_color }}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      ) : (
                        <div
                          className={`flex items-center gap-1 border border-slate-200 bg-slate-50 px-1.5 py-1 ${cardTheme.button}`}
                        >
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            aria-label="Restar"
                            className="rounded p-0.5 text-slate-700 hover:bg-slate-200"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-4 text-center text-xs font-bold tabular-nums">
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
        <div className="fixed inset-x-3 bottom-4 sm:bottom-5 z-40 mx-auto max-w-lg rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 shadow-[0_12px_35px_rgba(15,23,42,0.16)] backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {totalItems} {totalItems === 1 ? "producto" : "productos"} en tu pedido
              </p>
              <p className="text-sm font-extrabold text-slate-900 tabular-nums">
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
              className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white shadow-sm transition-transform active:scale-[0.98] hover:opacity-95 ${cardTheme.button}`}
              style={{ backgroundColor: store.primary_color }}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Ver pedido</span>
            </button>
          </div>
        </div>
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          primaryColor={store.primary_color}
          effectiveRate={effectiveRate}
          currencyDisplay={currencyDisplay}
          qty={cartMap[selectedProduct.id] ?? 0}
          onUpdateQty={updateCartQty}
          onOpenCart={() => setCartOpen(true)}
          onClose={() => setSelectedProduct(null)}
        />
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

      {/* Footer con deslinde comercial y atribución condicionada a hide_branding */}
      <footer className="border-t border-slate-200 bg-white px-4 py-4 text-center text-[11px] text-slate-400 space-y-1">
        <p>
          Precios, disponibilidad y entregas gestionados directamente por{" "}
          <span className="font-medium text-slate-500">{store.name}</span>.
        </p>
        {!store.hide_branding && (
          <p className="text-xs text-slate-500">
            Creado con{" "}
            <Link
              href="/"
              className="font-semibold text-slate-700 hover:underline"
            >
              {BRAND_CONFIG.name}
            </Link>
          </p>
        )}
      </footer>
    </div>
  );
}
