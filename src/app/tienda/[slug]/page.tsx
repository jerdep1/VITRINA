import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { resolveStoreBcvRate } from "@/lib/bcv";
import { StoreCatalog } from "@/components/store/StoreCatalog";
import type { ExchangeRate, Product, Store } from "@/types/database";

export const revalidate = 30;

interface StorePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: StorePageProps): Promise<Metadata> {
  const { slug } = await params;

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return { title: `Catálogo — ${slug}` };
  }

  try {
    const supabase = createPublicClient();
    const { data: store } = await supabase
      .from("stores")
      .select("name, category")
      .eq("slug", slug)
      .maybeSingle();

    if (!store) {
      return { title: "Tienda no encontrada" };
    }

    return {
      title: `${store.name} — Catálogo Digital`,
      description: `Consulta precios actualizados a tasa BCV en ${store.name} (${store.category}).`,
    };
  } catch {
    return { title: `Catálogo — ${slug}` };
  }
}

async function StoreCatalogLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: store } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!store) {
    notFound();
  }

  const [{ data: products }, { data: latestAutoRate }] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("store_id", store.id)
      .order("is_available", { ascending: false })
      .order("category", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("exchange_rates")
      .select("*")
      .order("fetched_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const typedStore = store as Store;
  const resolved = resolveStoreBcvRate(
    typedStore,
    (latestAutoRate as ExchangeRate | null) ?? null
  );

  return (
    <StoreCatalog
      store={typedStore}
      products={(products as Product[]) ?? []}
      effectiveRate={resolved.rate}
      rateUpdatedAt={resolved.updatedAt}
    />
  );
}

export default function StorePage({ params }: StorePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando catálogo...
        </div>
      }
    >
      <StoreCatalogLoader params={params} />
    </Suspense>
  );
}
