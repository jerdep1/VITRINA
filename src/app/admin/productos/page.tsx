import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getAdminStoreContext } from "@/lib/admin/context";
import { resolveStoreBcvRate } from "@/lib/bcv";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsManager } from "@/components/admin/ProductsManager";
import type { Product } from "@/types/database";

async function ProductsContent() {
  const { store, latestRates, proStats, productCount } =
    await getAdminStoreContext();
  const supabase = await createClient();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });

  const resolvedRate = resolveStoreBcvRate(store, latestRates);

  return (
    <AdminShell store={store} proStats={proStats} productCount={productCount}>
      <ProductsManager
        storeId={store.id}
        storePlan={store.plan ?? "free"}
        initialProducts={(products as Product[]) ?? []}
        effectiveRate={resolvedRate.rate}
      />
    </AdminShell>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando productos...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
