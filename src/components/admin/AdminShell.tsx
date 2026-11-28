"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  LogOut,
  Package,
  Settings,
  Sparkles,
  Store as StoreIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Store } from "@/types/database";

interface AdminShellProps {
  store: Store;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Tienda y BCV", icon: Settings },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/importar", label: "Importar IA", icon: Sparkles },
];

export function AdminShell({ store, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 sm:pb-8">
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
              <p className="truncate text-sm font-bold text-slate-900">{store.name}</p>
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

      <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>

      {/* Navegación Móvil Inferior */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white sm:hidden">
        <div className="grid grid-cols-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium ${
                  active ? "text-emerald-800" : "text-slate-500"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
