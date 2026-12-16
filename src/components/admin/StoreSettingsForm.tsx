"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LayoutGrid,
  List,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BRAND_CONFIG } from "@/config/brand";
import { compressImageToWebP } from "@/lib/utils/image";
import {
  normalizeWhatsAppNumber,
  slugify,
  STORE_CATEGORIES,
} from "@/lib/utils/store";
import type { LatestRatesMap } from "@/lib/bcv";
import type {
  CardStyle,
  CurrencyDisplay,
  HeaderStyle,
  LayoutMode,
  RateSource,
  Store,
} from "@/types/database";

interface StoreSettingsFormProps {
  initialStore: Store;
  initialRates: LatestRatesMap;
}

const COLOR_PRESETS = [
  "#065F46",
  "#1D4ED8",
  "#B91C1C",
  "#7C3AED",
  "#C2410C",
  "#111827",
];

export function StoreSettingsForm({
  initialStore,
  initialRates,
}: StoreSettingsFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialStore.name);
  const [slug, setSlug] = useState(initialStore.slug);
  const [category, setCategory] = useState(initialStore.category);
  const [whatsapp, setWhatsapp] = useState(initialStore.whatsapp_number);
  const [primaryColor, setPrimaryColor] = useState(initialStore.primary_color);
  const [logoUrl, setLogoUrl] = useState<string | null>(initialStore.logo_url);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(initialStore.layout_mode);
  const [currencyDisplay, setCurrencyDisplay] = useState<CurrencyDisplay>(
    initialStore.currency_display
  );
  const [headerStyle, setHeaderStyle] = useState<HeaderStyle>(
    initialStore.header_style ?? "clean"
  );
  const [cardStyle, setCardStyle] = useState<CardStyle>(
    initialStore.card_style ?? "rounded"
  );
  const [bannerText, setBannerText] = useState(initialStore.banner_text ?? "");
  const [hideBranding, setHideBranding] = useState(initialStore.hide_branding);

  const [rates, setRates] = useState<LatestRatesMap>(initialRates);
  const [rateSource, setRateSource] = useState<RateSource>(
    initialStore.rate_source ?? "bcv_usd"
  );
  const [showRateBadge, setShowRateBadge] = useState(
    initialStore.show_rate_badge ?? true
  );
  const [fxDiscountPercent, setFxDiscountPercent] = useState(
    initialStore.fx_discount_percent
      ? String(initialStore.fx_discount_percent)
      : ""
  );
  const [overrideActive, setOverrideActive] = useState(
    initialStore.bcv_override_active
  );
  const [overrideRate, setOverrideRate] = useState(
    initialStore.bcv_override_rate ? String(initialStore.bcv_override_rate) : ""
  );

  const initialPm = initialStore.payment_methods ?? {};
  const [pmPagoMovilEnabled, setPmPagoMovilEnabled] = useState(
    Boolean(initialPm.pago_movil?.enabled)
  );
  const [pmPagoMovilBank, setPmPagoMovilBank] = useState(
    initialPm.pago_movil?.bank ?? ""
  );
  const [pmPagoMovilId, setPmPagoMovilId] = useState(
    initialPm.pago_movil?.id_number ?? ""
  );
  const [pmPagoMovilPhone, setPmPagoMovilPhone] = useState(
    initialPm.pago_movil?.phone ?? ""
  );

  const [pmZelleEnabled, setPmZelleEnabled] = useState(
    Boolean(initialPm.zelle?.enabled)
  );
  const [pmZelleContact, setPmZelleContact] = useState(
    initialPm.zelle?.contact ?? ""
  );
  const [pmZelleHolder, setPmZelleHolder] = useState(
    initialPm.zelle?.holder_name ?? ""
  );

  const [pmBinanceEnabled, setPmBinanceEnabled] = useState(
    Boolean(initialPm.binance?.enabled)
  );
  const [pmBinancePayId, setPmBinancePayId] = useState(
    initialPm.binance?.pay_id ?? ""
  );

  const [pmCashEnabled, setPmCashEnabled] = useState(
    Boolean(initialPm.cash_usd?.enabled)
  );
  const [pmCashNote, setPmCashNote] = useState(
    initialPm.cash_usd?.note ?? ""
  );

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [syncingRate, setSyncingRate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setFeedback(null);

    try {
      const compressed = await compressImageToWebP(file, 400, 0.85);
      const supabase = createClient();
      const filePath = `${initialStore.id}/logo-${Date.now()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from("store-assets")
        .upload(filePath, compressed, {
          contentType: "image/webp",
        });

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("store-assets").getPublicUrl(filePath);

      setLogoUrl(publicUrl);
      setFeedback({
        type: "ok",
        text: "Logo optimizado y subido. Recuerda guardar los cambios.",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      setFeedback({
        type: "error",
        text: `No se pudo subir el logo: ${msg}`,
      });
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleSyncBcvNow() {
    setSyncingRate(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/sync-bcv", { method: "POST" });
      const data = (await res.json()) as {
        rates?: LatestRatesMap;
        error?: string;
      };

      if (!res.ok || !data.rates) {
        throw new Error(data.error || "Error al sincronizar");
      }

      setRates(data.rates);
      setFeedback({
        type: "ok",
        text: "Tasas del día (Dólar BCV, Euro BCV y USDT) actualizadas correctamente.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudieron consultar las tasas en este momento.",
      });
    } finally {
      setSyncingRate(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const cleanSlug = slugify(slug);
    if (!cleanSlug || cleanSlug.length < 3) {
      setFeedback({
        type: "error",
        text: "El enlace de tu tienda debe tener al menos 3 caracteres válidos.",
      });
      setSaving(false);
      return;
    }

    const cleanPhone = normalizeWhatsAppNumber(whatsapp);
    if (cleanPhone.length < 10) {
      setFeedback({
        type: "error",
        text: "Ingresa un número de WhatsApp válido.",
      });
      setSaving(false);
      return;
    }

    const parsedFxDiscount = fxDiscountPercent.trim()
      ? Math.min(90, Math.max(0, Number(fxDiscountPercent)))
      : 0;
    if (!Number.isFinite(parsedFxDiscount)) {
      setFeedback({
        type: "error",
        text: "Ingresa un porcentaje de descuento en divisas válido.",
      });
      setSaving(false);
      return;
    }

    const parsedOverride = overrideRate ? Number(overrideRate) : null;
    if (overrideActive && (!parsedOverride || parsedOverride <= 0)) {
      setFeedback({
        type: "error",
        text: "Ingresa una tasa manual válida mayor a 0.",
      });
      setSaving(false);
      return;
    }

    try {
      const supabase = createClient();

      if (cleanSlug !== initialStore.slug) {
        const { data: slugTaken } = await supabase
          .from("stores")
          .select("id")
          .eq("slug", cleanSlug)
          .neq("id", initialStore.id)
          .maybeSingle();

        if (slugTaken) {
          setFeedback({
            type: "error",
            text: "Ese enlace ya está en uso por otra tienda. Prueba con otro.",
          });
          setSaving(false);
          return;
        }
      }

      const { error } = await supabase
        .from("stores")
        .update({
          name: name.trim(),
          slug: cleanSlug,
          category,
          whatsapp_number: cleanPhone,
          primary_color: primaryColor,
          logo_url: logoUrl,
          layout_mode: layoutMode,
          currency_display: currencyDisplay,
          header_style: headerStyle,
          card_style: cardStyle,
          banner_text: bannerText.trim() || null,
          hide_branding: initialStore.plan === "pro" ? hideBranding : false,
          rate_source: rateSource,
          show_rate_badge: showRateBadge,
          fx_discount_percent: parsedFxDiscount,
          bcv_override_active: overrideActive,
          bcv_override_rate: parsedOverride,
          payment_methods: {
            pago_movil: {
              enabled: pmPagoMovilEnabled,
              bank: pmPagoMovilBank.trim(),
              id_number: pmPagoMovilId.trim(),
              phone: pmPagoMovilPhone.trim(),
            },
            zelle: {
              enabled: pmZelleEnabled,
              contact: pmZelleContact.trim(),
              holder_name: pmZelleHolder.trim(),
            },
            binance: {
              enabled: pmBinanceEnabled,
              pay_id: pmBinancePayId.trim(),
            },
            cash_usd: {
              enabled: pmCashEnabled,
              note: pmCashNote.trim(),
            },
          },
        })
        .eq("id", initialStore.id);

      if (error) {
        throw error;
      }

      setFeedback({
        type: "ok",
        text: "Configuración guardada correctamente.",
      });
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setFeedback({
        type: "error",
        text: msg
          ? `No se pudieron guardar los cambios: ${msg}`
          : "No se pudieron guardar los cambios. Intenta de nuevo.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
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

      {/* Conversión a Bolívares (Multi-tasa privada) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Conversión a Bolívares (solo visible para ti)
            </h2>
            <p className="text-xs text-slate-500">
              Elige la referencia para calcular tus precios en Bs. En tu catálogo público nunca se muestra el nombre de la fuente.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSyncBcvNow}
            disabled={syncingRate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncingRate ? "animate-spin" : ""}`} />
            <span>{syncingRate ? "Sincronizando..." : "Sincronizar tasas"}</span>
          </button>
        </div>

        {/* Selector de las 3 tasas automáticas */}
        <div className={`grid gap-2.5 sm:grid-cols-3 ${overrideActive ? "opacity-50 pointer-events-none" : ""}`}>
          {(
            [
              { id: "bcv_usd", label: "Dólar BCV", data: rates.bcv_usd },
              { id: "bcv_eur", label: "Euro BCV", data: rates.bcv_eur },
              { id: "usdt", label: "USDT", data: rates.usdt },
            ] as const
          ).map((item) => {
            const active = rateSource === item.id && !overrideActive;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRateSource(item.id)}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-emerald-700 bg-emerald-50/70 ring-1 ring-emerald-700"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <span className="text-xs font-bold text-slate-900">{item.label}</span>
                <span className="mt-1 text-base font-extrabold text-emerald-800 tabular-nums">
                  {item.data
                    ? `Bs. ${Number(item.data.rate).toFixed(2)}`
                    : "Sin sincronizar"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tasa manual */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Usar tasa manual personalizada
              </span>
              <span className="block text-xs text-slate-500">
                Fija tú mismo el valor exacto en Bolívares por cada 1 USD.
              </span>
            </div>
            <input
              type="checkbox"
              checked={overrideActive}
              onChange={(e) => setOverrideActive(e.target.checked)}
              className="h-5 w-5 rounded accent-emerald-700"
            />
          </label>

          {overrideActive && (
            <div>
              <label
                htmlFor="overrideRate"
                className="block text-xs font-medium text-slate-700"
              >
                Tu tasa manual (Bs por 1 USD)
              </label>
              <input
                id="overrideRate"
                type="number"
                step="0.01"
                min="0.01"
                value={overrideRate}
                onChange={(e) => setOverrideRate(e.target.value)}
                placeholder="Ej. 950.00"
                className="mt-1 w-full max-w-xs rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Mostrar u ocultar la cifra de la tasa en el encabezado público */}
        <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 cursor-pointer">
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              Mostrar número de tasa en el encabezado del catálogo
            </span>
            <span className="block text-xs text-slate-500">
              Si lo desactivas, tus clientes solo verán el precio final ya calculado en Bs.
            </span>
          </div>
          <input
            type="checkbox"
            checked={showRateBadge}
            onChange={(e) => setShowRateBadge(e.target.checked)}
            className="h-5 w-5 rounded accent-emerald-700"
          />
        </label>

        {/* Descuento por pago en divisas */}
        <div className="rounded-xl border border-slate-200 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label
                htmlFor="fxDiscount"
                className="block text-sm font-semibold text-slate-900"
              >
                Descuento por pago en divisas (%) — opcional
              </label>
              <span className="block text-xs text-slate-500">
                Se aplica automáticamente en el carrito si el comprador elige Efectivo USD, Zelle o USDT.
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                id="fxDiscount"
                type="number"
                step="1"
                min="0"
                max="90"
                value={fxDiscountPercent}
                onChange={(e) => setFxDiscountPercent(e.target.value)}
                placeholder="0"
                className="w-20 rounded-xl border border-slate-300 bg-white px-3 py-2 text-right text-sm font-bold tabular-nums focus:border-emerald-600 focus:outline-none"
              />
              <span className="text-sm font-semibold text-slate-500">%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Identidad y Branding */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Identidad y Branding</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">
              Nombre del comercio
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700">
              Rubro
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {STORE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-slate-700">
            Enlace de tu catálogo
          </label>
          <div className="mt-1 flex rounded-xl border border-slate-300 overflow-hidden focus-within:border-emerald-600">
            <span className="bg-slate-100 px-3 py-2.5 text-xs sm:text-sm text-slate-500 border-r border-slate-300">
              /tienda/
            </span>
            <input
              id="slug"
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="mi-comercio"
              className="w-full px-3 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Si cambias el enlace, el anterior dejará de funcionar.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-slate-700">
              WhatsApp receptor de pedidos
            </label>
            <input
              id="whatsapp"
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Color principal de marca
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setPrimaryColor(hex)}
                  aria-label={`Color ${hex}`}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${
                    primaryColor.toLowerCase() === hex.toLowerCase()
                      ? "scale-110 border-slate-900"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
              />
            </div>
          </div>
        </div>

        {/* Logo */}
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Logo del comercio (opcional)
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`Logo de ${name}`}
                className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
                Sin logo
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingLogo ? "Subiendo..." : "Subir logo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  className="hidden"
                />
              </label>

              {logoUrl && (
                <button
                  type="button"
                  onClick={() => setLogoUrl(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Quitar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Preferencias del Catálogo */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Diseño del catálogo</h2>

        <div>
          <span className="block text-sm font-medium text-slate-700">
            Vista predeterminada
          </span>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                layoutMode === "grid"
                  ? "border-emerald-700 bg-emerald-50/50"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <LayoutGrid className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Vista Cuadrícula</p>
                <p className="text-xs text-slate-500">
                  Ideal para ropa, tecnología o alimentos con foto destacada.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setLayoutMode("list")}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                layoutMode === "list"
                  ? "border-emerald-700 bg-emerald-50/50"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <List className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Vista Lista Compacta</p>
                <p className="text-xs text-slate-500">
                  Alta densidad de datos y SKU para ferreterías, repuestos o mayoristas.
                </p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700">
            Moneda visible por defecto
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                { value: "both", label: "USD y Bs (ambos)" },
                { value: "usd", label: "Solo USD ($)" },
                { value: "bs", label: "Solo Bolívares (Bs)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCurrencyDisplay(opt.value)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  currencyDisplay === opt.value
                    ? "border-emerald-700 bg-emerald-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Estilo de cabecera y mensaje */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="block text-sm font-medium text-slate-700">
              Estilo de portada
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  { value: "clean", label: "Limpia" },
                  { value: "tinted", label: "Tinte suave" },
                  { value: "gradient", label: "Color completo" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setHeaderStyle(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    headerStyle === opt.value
                      ? "border-emerald-700 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700">
              Estilo de tarjetas y botones
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  { value: "rounded", label: "Orgánico" },
                  { value: "minimal", label: "Editorial" },
                  { value: "pill", label: "Boutique" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCardStyle(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    cardStyle === opt.value
                      ? "border-emerald-700 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="bannerText" className="block text-sm font-medium text-slate-700">
            Mensaje o promo de portada (opcional)
          </label>
          <input
            id="bannerText"
            type="text"
            maxLength={100}
            value={bannerText}
            onChange={(e) => setBannerText(e.target.value)}
            placeholder="Ej. Envíos gratis en Caracas · Atención de Lun a Sáb"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-500">
            Aparece en tu catálogo y también en el encabezado del PDF del día.
          </p>
        </div>

        <label
          className={`flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 ${
            initialStore.plan === "pro"
              ? "cursor-pointer"
              : "bg-slate-50 opacity-75 cursor-not-allowed"
          }`}
        >
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              Ocultar marca {BRAND_CONFIG.name} en el pie de página
            </span>
            <span className="block text-xs text-slate-500">
              {initialStore.plan === "pro"
                ? "Activado para tu Plan Pro."
                : "Disponible únicamente en Plan Pro."}
            </span>
          </div>
          <input
            type="checkbox"
            disabled={initialStore.plan !== "pro"}
            checked={initialStore.plan === "pro" ? hideBranding : false}
            onChange={(e) => setHideBranding(e.target.checked)}
            className="h-5 w-5 rounded accent-emerald-700 disabled:opacity-50"
          />
        </label>
      </section>

      {/* Sección 5: Métodos de pago opcionales */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Métodos de pago (opcional)
          </h2>
          <p className="text-xs text-slate-500">
            Si activas al menos uno, tus clientes verán tus datos listos para copiar dentro del carrito antes de abrir WhatsApp.
          </p>
        </div>

        {/* Pago Móvil */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Pago Móvil
              </span>
              <span className="block text-xs text-slate-500">
                Muestra banco, cédula/RIF, teléfono y monto exacto en Bolívares.
              </span>
            </div>
            <input
              type="checkbox"
              checked={pmPagoMovilEnabled}
              onChange={(e) => setPmPagoMovilEnabled(e.target.checked)}
              className="h-5 w-5 rounded accent-emerald-700"
            />
          </label>
          {pmPagoMovilEnabled && (
            <div className="grid gap-3 pt-1 sm:grid-cols-3">
              <input
                type="text"
                value={pmPagoMovilBank}
                onChange={(e) => setPmPagoMovilBank(e.target.value)}
                placeholder="Banco (ej. Banesco)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="text"
                value={pmPagoMovilId}
                onChange={(e) => setPmPagoMovilId(e.target.value)}
                placeholder="Cédula o RIF (ej. V-12345678)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="text"
                value={pmPagoMovilPhone}
                onChange={(e) => setPmPagoMovilPhone(e.target.value)}
                placeholder="Teléfono (ej. 0414-1234567)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Zelle */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Zelle
              </span>
              <span className="block text-xs text-slate-500">
                Correo o teléfono y titular para pagos en USD.
              </span>
            </div>
            <input
              type="checkbox"
              checked={pmZelleEnabled}
              onChange={(e) => setPmZelleEnabled(e.target.checked)}
              className="h-5 w-5 rounded accent-emerald-700"
            />
          </label>
          {pmZelleEnabled && (
            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <input
                type="text"
                value={pmZelleContact}
                onChange={(e) => setPmZelleContact(e.target.value)}
                placeholder="Correo o teléfono Zelle"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="text"
                value={pmZelleHolder}
                onChange={(e) => setPmZelleHolder(e.target.value)}
                placeholder="Nombre del titular"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Binance Pay */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Binance Pay
              </span>
              <span className="block text-xs text-slate-500">
                Pay ID o correo registrado en Binance.
              </span>
            </div>
            <input
              type="checkbox"
              checked={pmBinanceEnabled}
              onChange={(e) => setPmBinanceEnabled(e.target.checked)}
              className="h-5 w-5 rounded accent-emerald-700"
            />
          </label>
          {pmBinanceEnabled && (
            <div className="pt-1">
              <input
                type="text"
                value={pmBinancePayId}
                onChange={(e) => setPmBinancePayId(e.target.value)}
                placeholder="Pay ID o correo de Binance"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Efectivo / Divisas */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-slate-900">
                Efectivo / Divisas
              </span>
              <span className="block text-xs text-slate-500">
                Muestra una nota breve opcional al cliente (ej. estado de billetes).
              </span>
            </div>
            <input
              type="checkbox"
              checked={pmCashEnabled}
              onChange={(e) => setPmCashEnabled(e.target.checked)}
              className="h-5 w-5 rounded accent-emerald-700"
            />
          </label>
          {pmCashEnabled && (
            <div className="pt-1">
              <input
                type="text"
                maxLength={120}
                value={pmCashNote}
                onChange={(e) => setPmCashNote(e.target.value)}
                placeholder="Ej. Solo billetes en buen estado"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
        >
          {saving ? "Guardando..." : "Guardar configuración"}
        </button>
      </div>
    </form>
  );
}
