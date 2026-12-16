import { createAdminClient } from "@/lib/supabase/admin";
import { BRAND_CONFIG } from "@/config/brand";

export interface ProOfferStats {
  limit: number;
  used: number;
  remaining: number;
  isFoundingOpen: boolean;
}

/**
 * Consulta en tiempo real cuántas tiendas tienen plan 'pro' activo en Supabase
 * para mostrar los cupos restantes de la oferta de lanzamiento (primeros 50).
 */
export async function getProOfferStats(): Promise<ProOfferStats> {
  const limit = BRAND_CONFIG.proFoundingLimit;
  let used = 0;

  try {
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      const admin = createAdminClient();
      const { count, error } = await admin
        .from("stores")
        .select("id", { count: "exact", head: true })
        .eq("plan", "pro");

      if (!error && typeof count === "number") {
        used = Math.max(0, count);
      }
    }
  } catch {
    used = 0;
  }

  const remaining = Math.max(0, limit - used);
  return {
    limit,
    used,
    remaining,
    isFoundingOpen: remaining > 0,
  };
}
