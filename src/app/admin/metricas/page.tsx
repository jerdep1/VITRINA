import { Suspense } from "react";
import {
  BarChart3,
  Eye,
  Lock,
  MessageCircle,
  SearchX,
  TrendingUp,
} from "lucide-react";
import { BRAND_CONFIG, getProWhatsAppUrl } from "@/config/brand";
import { createClient } from "@/lib/supabase/server";
import { getAdminStoreContext } from "@/lib/admin/context";
import { AdminShell } from "@/components/admin/AdminShell";

interface DailyMetricRow {
  metric_date: string;
  views: number;
  whatsapp_clicks: number;
}

interface MissedSearchRow {
  id: string;
  term: string;
  search_count: number;
  last_searched_at: string;
}

async function MetricsContent() {
  const { store, proStats, productCount } = await getAdminStoreContext();
  const supabase = await createClient();

  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - 30);
  const sinceIso = sinceDate.toISOString().slice(0, 10);

  const [{ data: dailyRows }, { data: missedRows }] = await Promise.all([
    supabase
      .from("store_metrics_daily")
      .select("metric_date, views, whatsapp_clicks")
      .eq("store_id", store.id)
      .gte("metric_date", sinceIso)
      .order("metric_date", { ascending: false }),
    supabase
      .from("store_missed_searches")
      .select("id, term, search_count, last_searched_at")
      .eq("store_id", store.id)
      .order("search_count", { ascending: false })
      .limit(20),
  ]);

  const daily = (dailyRows as DailyMetricRow[] | null) ?? [];
  const missed = (missedRows as MissedSearchRow[] | null) ?? [];

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenIso = sevenDaysAgo.toISOString().slice(0, 10);

  const views7d = daily
    .filter((r) => r.metric_date >= sevenIso)
    .reduce((acc, r) => acc + Number(r.views || 0), 0);
  const clicks7d = daily
    .filter((r) => r.metric_date >= sevenIso)
    .reduce((acc, r) => acc + Number(r.whatsapp_clicks || 0), 0);

  const views30d = daily.reduce((acc, r) => acc + Number(r.views || 0), 0);
  const clicks30d = daily.reduce(
    (acc, r) => acc + Number(r.whatsapp_clicks || 0),
    0
  );

  const conversion30d =
    views30d > 0 ? Math.round((clicks30d / views30d) * 100) : 0;

  const isPro = store.plan === "pro";

  return (
    <AdminShell store={store} proStats={proStats} productCount={productCount}>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Métricas e Inteligencia de Ventas
          </h1>
          <p className="text-xs text-slate-500">
            Descubre cuántas personas visitan tu catálogo, cuántas arman pedido y qué productos buscan sin encontrar.
          </p>
        </div>

        {/* Tarjetas resumen */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Visitas al catálogo
              </span>
              <Eye className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
              {views7d}
              <span className="ml-1.5 text-xs font-normal text-slate-400">
                últimos 7 días
              </span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              Últimos 30 días: <strong>{views30d}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Pedidos a WhatsApp
              </span>
              <MessageCircle className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
              {clicks7d}
              <span className="ml-1.5 text-xs font-normal text-slate-400">
                últimos 7 días
              </span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              Últimos 30 días: <strong>{clicks30d}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Intención de compra (30d)
              </span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-700 tabular-nums">
              {conversion30d}%
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Porcentaje de visitas que pulsan enviar pedido
            </p>
          </div>
        </div>

        {/* Búsquedas sin resultados */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <SearchX className="h-4.5 w-4.5 text-amber-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Búsquedas sin resultados
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Productos que tus clientes escribieron en tu buscador pero aún no tienes publicados.
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200">
              {missed.length} términos
            </span>
          </div>

          {missed.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <BarChart3 className="mx-auto h-7 w-7 text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-600">
                Aún no se han registrado búsquedas sin resultados en tu tienda.
              </p>
            </div>
          ) : isPro ? (
            <div className="divide-y divide-slate-100">
              {missed.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      &ldquo;{row.term}&rdquo;
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Última vez:{" "}
                      {new Date(row.last_searched_at).toLocaleDateString("es-VE")}
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
                    {row.search_count}{" "}
                    {row.search_count === 1 ? "búsqueda" : "búsquedas"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center space-y-3">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Tus clientes buscaron {missed.length}{" "}
                  {missed.length === 1
                    ? "producto que no encontraron"
                    : "productos que no encontraron"}
                </p>
                <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
                  Desbloquea la lista exacta de términos buscados con el{" "}
                  <strong>Plan Pro</strong> para saber qué mercancía te están pidiendo.
                </p>
                <p className="mt-1.5 text-[11px] font-semibold text-emerald-800">
                  {BRAND_CONFIG.proOfferSubtext}
                </p>
              </div>
              <a
                href={getProWhatsAppUrl(store.name, store.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#047857]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{BRAND_CONFIG.proCtaLabel}</span>
              </a>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}

export default function AdminMetricsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando métricas...
        </div>
      }
    >
      <MetricsContent />
    </Suspense>
  );
}
