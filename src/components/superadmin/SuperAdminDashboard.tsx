"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Crown,
  ExternalLink,
  Mail,
  Search,
  ShieldCheck,
  Store as StoreIcon,
  UserCheck,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import type { Store, StorePlan } from "@/types/database";

export interface SuperAdminStoreRow extends Store {
  productCount: number;
  ownerEmail: string;
}

export interface PendingUserRow {
  id: string;
  email: string;
  createdAt: string;
  confirmed: boolean;
}

interface SuperAdminDashboardProps {
  initialStores: SuperAdminStoreRow[];
  pendingUsers: PendingUserRow[];
  adminEmail: string;
}

export function SuperAdminDashboard({
  initialStores,
  pendingUsers,
  adminEmail,
}: SuperAdminDashboardProps) {
  const [stores, setStores] = useState<SuperAdminStoreRow[]>(initialStores);
  const [query, setQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | StorePlan>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const pro = stores.filter((s) => s.plan === "pro").length;
    const free = stores.length - pro;
    return { total: stores.length, free, pro };
  }, [stores]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stores.filter((s) => {
      if (planFilter !== "all" && s.plan !== planFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.ownerEmail.toLowerCase().includes(q) ||
        s.whatsapp_number.includes(q)
      );
    });
  }, [stores, query, planFilter]);

  async function updateStore(
    storeId: string,
    patch: { plan?: StorePlan; hide_branding?: boolean }
  ) {
    setUpdatingId(storeId);
    setError(null);

    try {
      const res = await fetch("/api/superadmin/stores", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, ...patch }),
      });

      const data = (await res.json()) as { store?: Store; error?: string };
      if (!res.ok || !data.store) {
        throw new Error(data.error || "Error al actualizar.");
      }

      setStores((prev) =>
        prev.map((row) =>
          row.id === storeId ? { ...row, ...data.store } : row
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo actualizar la tienda."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                Panel Personal — {BRAND_CONFIG.name}
              </h1>
              <p className="text-xs text-slate-500">Conectado como {adminEmail}</p>
            </div>
          </div>

          <Link
            href="/admin"
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Ir a mi tienda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-5">
        {/* Resumen */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total comercios</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Plan Free</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-700">
              {stats.free}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
            <p className="text-xs font-medium text-amber-800">Plan Pro</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-900">
              {stats.pro}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Buscador y filtros */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por correo, comercio, slug, rubro o WhatsApp..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
            {(
              [
                { id: "all", label: "Todos" },
                { id: "free", label: "Free" },
                { id: "pro", label: "Pro" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPlanFilter(opt.id)}
                className={`rounded-lg px-3 py-1.5 ${
                  planFilter === opt.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de comercios */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            <StoreIcon className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            No hay comercios que coincidan con el filtro.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((store) => {
              const isPro = store.plan === "pro";
              const isBusy = updatingId === store.id;

              return (
                <div
                  key={store.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {store.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isPro
                            ? "bg-amber-100 text-amber-800 border border-amber-300"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {isPro && <Crown className="h-3 w-3" />}
                        {isPro ? "PRO" : "FREE"}
                      </span>
                      <Link
                        href={`/tienda/${store.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
                      >
                        <span>/tienda/{store.slug}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>

                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span>{store.ownerEmail}</span>
                    </p>

                    <p className="text-xs text-slate-500">
                      {store.category} · WhatsApp: +{store.whatsapp_number} ·
                      Productos:{" "}
                      <span className="font-semibold text-slate-700">
                        {store.productCount}
                        {!isPro && ` / ${BRAND_CONFIG.freeProductLimit}`}
                      </span>{" "}
                      · Creada el{" "}
                      {new Date(store.created_at).toLocaleDateString("es-VE")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        updateStore(store.id, {
                          hide_branding: !store.hide_branding,
                        })
                      }
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                        store.hide_branding
                          ? "border-teal-700 bg-teal-50 text-teal-800"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {store.hide_branding ? "Sin marca" : "Con marca"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        updateStore(store.id, {
                          plan: isPro ? "free" : "pro",
                        })
                      }
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors disabled:opacity-50 ${
                        isPro
                          ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                          : "bg-amber-500 text-white hover:bg-amber-600"
                      }`}
                    >
                      {isBusy
                        ? "Guardando..."
                        : isPro
                        ? "Pasar a Free"
                        : "Hacer Pro"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Usuarios registrados sin tienda creada aún */}
        {pendingUsers.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">
                Usuarios registrados sin tienda aún ({pendingUsers.length})
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Crearon su cuenta en /registro pero todavía no completan /onboarding.
            </p>
            <div className="divide-y divide-slate-100">
              {pendingUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <span className="font-medium text-slate-800">{u.email}</span>
                  <div className="flex items-center gap-2 text-slate-500">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.confirmed
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {u.confirmed ? "Correo confirmado" : "Pendiente confirmar"}
                    </span>
                    <span>
                      {new Date(u.createdAt).toLocaleDateString("es-VE")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
