import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { buildLatestRatesMap, type LatestRatesMap } from "@/lib/bcv";
import type { ExchangeRate, Store } from "@/types/database";

export async function getAdminStoreContext(): Promise<{
  store: Store;
  latestRates: LatestRatesMap;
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

  const { data: rateRows } = await supabase
    .from("exchange_rates")
    .select("*")
    .order("fetched_at", { ascending: false })
    .limit(20);

  return {
    store: store as Store,
    latestRates: buildLatestRatesMap((rateRows as ExchangeRate[]) ?? []),
  };
}
