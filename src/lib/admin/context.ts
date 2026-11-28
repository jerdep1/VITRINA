import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ExchangeRate, Store } from "@/types/database";

export async function getAdminStoreContext(): Promise<{
  store: Store;
  latestAutoRate: ExchangeRate | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: store } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!store) {
    redirect("/onboarding");
  }

  const { data: latestAutoRate } = await supabase
    .from("exchange_rates")
    .select("*")
    .order("fetched_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    store: store as Store,
    latestAutoRate: (latestAutoRate as ExchangeRate | null) ?? null,
  };
}
