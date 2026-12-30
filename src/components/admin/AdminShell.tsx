"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Crown,
  ExternalLink,
  LogOut,
  MessageCircle,
  Package,
  Settings,
  Sparkles,
  Store as StoreIcon,
} from "lucide-react";
import { BRAND_CONFIG, getProWhatsAppUrl } from "@/config/brand";
import type { ProOfferStats } from "@/lib/pro-spots";
import { createClient } from "@/lib/supabase/client";
import { VitriWelcomeGuide } from "@/components/admin/VitriWelcomeGuide";
import type { Store } from "@/types/database";

interface AdminShellProps {
  store: Store;
  proStats?: ProOfferStats;
  productCount?: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Tienda", icon: Settings },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/importar", label: "Importar IA", icon: Sparkles },
  { href: "/admin/metricas", label: "Métricas", icon: BarChart3 },
];

export function AdminShell({
  store,
  proStats,
  productCount = 0,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isPro = store.plan === "pro";
  const isFoundingOpen = proStats ? proStats.isFoundingOpen : true;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-28 sm:pb-8">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: store.primary_color }}
            >
              <StoreIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-bold text-slate-900">
                  {store.name}
                </p>
                {isPro && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    <Crown className="h-3 w-3" />
                    PRO
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-slate-500">/tienda/{store.slug}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/tienda/${store.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>Ver catálogo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              title="Cerrar sesión"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* Navegación Desktop */}
        <nav className="hidden border-t border-slate-100 sm:block">
          <div className="mx-auto flex max-w-4xl gap-1 px-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-emerald-800 text-emerald-800"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 space-y-5">
        {/* Guía paso a paso con Vitri */}
        <VitriWelcomeGuide store={store} productCount={productCount} />

        {/* Banner CTA Plan Pro para tiendas en Plan Free */}
        {!isPro && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0F172A] px-4 py-3.5 text-white shadow-xs">
            <div className="space-y-0.5">
              <p className="text-xs font-bold sm:text-sm">
                ¿Quieres productos ilimitados y quitar el pie de marca?
              </p>
              <p className="text-[11px] text-amber-300 font-medium tabular-nums">
                {proStats
                  ? isFoundingOpen
                    ? `Quedan ${proStats.remaining} de ${proStats.limit} cupos a $10 pago único de por vida · Después $5/mes.`
                    : `Cupos de lanzamiento agotados (${proStats.limit}/${proStats.limit}) · Plan Pro a $5/mes.`
                  : BRAND_CONFIG.proOfferSubtext}
              </p>
            </div>
            <a
              href={getProWhatsAppUrl(store.name, store.slug, isFoundingOpen)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-[#059669] hover:text-white sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {isFoundingOpen
                  ? BRAND_CONFIG.proCtaLabel
                  : "Hazte Pro por $5/mes"}
              </span>
            </a>
          </div>
        )}

        {children}
      </main>

      {/* Navegación Móvil Inferior (elevada para no chocar con badges inferiores) */}
      <nav className="fixed inset-x-3 bottom-12 z-30 rounded-2xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur sm:hidden">
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium ${
                  active ? "text-emerald-800" : "text-slate-500"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
