import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSuperAdminEmail } from "@/lib/superadmin";
import {
  SuperAdminDashboard,
  type PendingUserRow,
  type SuperAdminStoreRow,
} from "@/components/superadmin/SuperAdminDashboard";
import type { Store } from "@/types/database";

async function SuperAdminContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!isSuperAdminEmail(user.email)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-3 text-lg font-bold text-slate-900">
          Acceso restringido
        </h1>
        <p className="mt-1 max-w-sm text-sm text-slate-600">
          Este panel es exclusivo para el administrador de la plataforma.
        </p>
        <Link
          href="/admin"
          className="mt-5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Volver a mi panel
        </Link>
      </div>
    );
  }

  const admin = createAdminClient();
  const [
    { data: stores, error: storesError },
    { data: productRows },
    { data: authUsersData },
  ] = await Promise.all([
    supabase.from("stores").select("*").order("created_at", { ascending: false }),
    supabase.from("products").select("store_id"),
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  if (storesError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700">
          Error al cargar comercios: {storesError.message}
        </div>
      </div>
    );
  }

  const userById = new Map<
    string,
    { email: string; fullName: string; phone: string }
  >();
  const authUsers = authUsersData?.users ?? [];
  for (const u of authUsers) {
    const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
    userById.set(u.id, {
      email: u.email ?? "Sin correo",
      fullName: typeof meta.full_name === "string" ? meta.full_name : "",
      phone: typeof meta.phone === "string" ? meta.phone : "",
    });
  }

  const countByStore = new Map<string, number>();
  for (const row of (productRows ?? []) as { store_id: string }[]) {
    countByStore.set(row.store_id, (countByStore.get(row.store_id) ?? 0) + 1);
  }

  const storeOwnerIds = new Set<string>();
  const rows: SuperAdminStoreRow[] = ((stores as Store[]) ?? []).map((s) => {
    storeOwnerIds.add(s.owner_id);
    const ownerInfo = userById.get(s.owner_id);
    return {
      ...s,
      plan: s.plan ?? "free",
      productCount: countByStore.get(s.id) ?? 0,
      ownerEmail: ownerInfo?.email ?? "Sin correo",
      ownerName: ownerInfo?.fullName || s.name,
      ownerPhone: s.whatsapp_number || ownerInfo?.phone || "",
    };
  });

  const pendingUsers: PendingUserRow[] = authUsers
    .filter((u) => !storeOwnerIds.has(u.id))
    .map((u) => {
      const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
      return {
        id: u.id,
        email: u.email ?? "Sin correo",
        fullName: typeof meta.full_name === "string" ? meta.full_name : "",
        phone: typeof meta.phone === "string" ? meta.phone : "",
        createdAt: u.created_at,
        confirmed: Boolean(u.email_confirmed_at),
      };
    });

  return (
    <SuperAdminDashboard
      initialStores={rows}
      pendingUsers={pendingUsers}
      adminEmail={user.email ?? ""}
    />
  );
}

export default function SuperAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Cargando panel personal...
        </div>
      }
    >
      <SuperAdminContent />
    </Suspense>
  );
}
