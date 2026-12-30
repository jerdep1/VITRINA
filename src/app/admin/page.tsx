import { Suspense } from "react";
import { getAdminStoreContext } from "@/lib/admin/context";
import { AdminShell } from "@/components/admin/AdminShell";
import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";

async function AdminSettingsContent() {
  const { store, latestRates, proStats, productCount } =
    await getAdminStoreContext();

  return (
    <AdminShell store={store} proStats={proStats} productCount={productCount}>
      <StoreSettingsForm
        initialStore={store}
        initialRates={latestRates}
      />
    </AdminShell>
  );
}

export default function AdminHomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando panel administrativo...
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}
