"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Package,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import type { Store } from "@/types/database";

interface VitriWelcomeGuideProps {
  store: Store;
  productCount: number;
}

function subscribeGuideStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("vitrina-guide-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("vitrina-guide-change", callback);
  };
}

export function VitriWelcomeGuide({
  store,
  productCount,
}: VitriWelcomeGuideProps) {
  const storageKey = `vitrina_guide_dismissed_${store.id}`;
  const sharedKey = `vitrina_guide_shared_${store.id}`;

  const isDismissed = useSyncExternalStore(
    subscribeGuideStorage,
    () => {
      try {
        return localStorage.getItem(storageKey) === "1";
      } catch {
        return false;
      }
    },
    () => true
  );

  const hasShared = useSyncExternalStore(
    subscribeGuideStorage,
    () => {
      try {
        return localStorage.getItem(sharedKey) === "1";
      } catch {
        return false;
      }
    },
    () => false
  );

  const [copiedLink, setCopiedLink] = useState(false);

  function setDismissed(dismiss: boolean) {
    try {
      if (dismiss) {
        localStorage.setItem(storageKey, "1");
      } else {
        localStorage.removeItem(storageKey);
      }
      window.dispatchEvent(new Event("vitrina-guide-change"));
    } catch {
      // Ignorar si localStorage está restringido
    }
  }

  async function handleCopyStoreLink() {
    const url = `${BRAND_CONFIG.siteUrl}/tienda/${store.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      localStorage.setItem(sharedKey, "1");
      window.dispatchEvent(new Event("vitrina-guide-change"));
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignorar si portapapeles no está disponible
    }
  }

  if (isDismissed) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Ver guía de Vitri</span>
        </button>
      </div>
    );
  }

  const step1Done = productCount > 0;
  const hasCustomPayment = Boolean(
    store.payment_methods?.pago_movil?.enabled ||
      store.payment_methods?.zelle?.enabled ||
      store.payment_methods?.binance?.enabled ||
      store.payment_methods?.cash_usd?.enabled
  );
  const step2Done =
    Boolean(store.logo_url) ||
    Boolean(store.banner_text) ||
    hasCustomPayment ||
    store.rate_source !== "bcv_usd";
  const step3Done = hasShared;
  const completedCount = [step1Done, step2Done, step3Done].filter(Boolean).length;

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <img
            src="/mascot-vitri.jpg"
            alt="Vitri, asistente de Vitrina"
            className="h-13 w-13 shrink-0 rounded-2xl border border-emerald-200 object-cover shadow-xs"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                ¡Hola! Soy Vitri, tu guía rápida
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 tabular-nums">
                {completedCount}/3 listos
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Sigue estos 3 pasos para dejar <strong>{store.name}</strong> lista para recibir pedidos por WhatsApp:
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Ocultar guía"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {/* Paso 1 */}
        <div
          className={`flex flex-col justify-between rounded-xl border p-3.5 ${
            step1Done
              ? "border-emerald-200 bg-emerald-50/50"
              : "border-slate-200 bg-slate-50/60"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                Paso 1
              </span>
              {step1Done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            </div>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Sube tus productos
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
              Pega tu lista de WhatsApp o Excel con IA, o agrégalos uno por uno.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Link
              href="/admin/importar"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
            >
              <Sparkles className="h-3 w-3" />
              <span>Importar con IA</span>
            </Link>
            <Link
              href="/admin/productos"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Package className="h-3 w-3" />
              <span>Productos</span>
            </Link>
          </div>
        </div>

        {/* Paso 2 */}
        <div
          className={`flex flex-col justify-between rounded-xl border p-3.5 ${
            step2Done
              ? "border-emerald-200 bg-emerald-50/50"
              : "border-slate-200 bg-slate-50/60"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                Paso 2
              </span>
              {step2Done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            </div>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Elige tu tasa y pagos
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
              Usa Dólar BCV, Euro o tasa manual, y activa Pago Móvil o Zelle opcional.
            </p>
          </div>
          <div className="mt-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Settings className="h-3 w-3" />
              <span>Configurar tienda</span>
            </Link>
          </div>
        </div>

        {/* Paso 3 */}
        <div
          className={`flex flex-col justify-between rounded-xl border p-3.5 ${
            step3Done
              ? "border-emerald-200 bg-emerald-50/50"
              : "border-slate-200 bg-slate-50/60"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                Paso 3
              </span>
              {step3Done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            </div>
            <p className="mt-1 text-xs font-bold text-slate-900">
              Comparte tu enlace
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
              Pégalo en tu bio de Instagram y en tus estados de WhatsApp.
            </p>
          </div>
          <div className="mt-3">
            <button
              type="button"
              onClick={handleCopyStoreLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span>¡Enlace copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
