import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getAdminStoreContext } from "@/lib/admin/context";
import { AdminShell } from "@/components/admin/AdminShell";
import { AiImporter } from "@/components/admin/AiImporter";

async function ImportContent() {
  const { store, proStats, productCount } = await getAdminStoreContext();
  const supabase = await createClient();
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("store_id", store.id);

  return (
    <AdminShell store={store} proStats={proStats} productCount={productCount}>
      <AiImporter
        storeId={store.id}
        storeCategory={store.category}
        storePlan={store.plan ?? "free"}
        currentProductCount={count ?? 0}
      />
    </AdminShell>
  );
}

export default function AdminImportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando importador...
        </div>
      }
    >
      <ImportContent />
    </Suspense>
  );
}
