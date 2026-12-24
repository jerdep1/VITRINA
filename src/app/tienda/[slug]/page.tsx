import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { createPublicClient } from "@/lib/supabase/public";
import { buildLatestRatesMap, resolveStoreBcvRate } from "@/lib/bcv";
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
      .select("name, category, logo_url, banner_text")
      .eq("slug", slug)
      .maybeSingle();

    if (!store) {
      return { title: "Tienda no encontrada" };
    }

    const title = `${store.name} — Catálogo Digital`;
    const description = store.banner_text
      ? `${store.banner_text} · ${store.name} (${store.category})`
      : `Consulta el catálogo actualizado de ${store.name} (${store.category}) con precios al día y pedidos por WhatsApp.`;
    const storeUrl = `${BRAND_CONFIG.siteUrl}/tienda/${slug}`;
    const ogImages = store.logo_url
      ? [{ url: store.logo_url, alt: store.name }]
      : [
          {
            url: "/logo-vitrina.jpg",
            width: 1024,
            height: 1024,
            alt: store.name,
          },
        ];

    return {
      title,
      description,
      alternates: {
        canonical: `/tienda/${slug}`,
      },
      openGraph: {
        type: "website",
        locale: "es_VE",
        url: storeUrl,
        siteName: store.name,
        title,
        description,
        images: ogImages,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ogImages.map((img) => img.url),
      },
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

  const [{ data: products }, { data: rateRows }] = await Promise.all([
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
      .limit(20),
  ]);

  const typedStore = store as Store;
  const ratesMap = buildLatestRatesMap((rateRows as ExchangeRate[]) ?? []);
  const resolved = resolveStoreBcvRate(typedStore, ratesMap);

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
