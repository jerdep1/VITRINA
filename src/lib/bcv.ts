import { createAdminClient } from "@/lib/supabase/admin";
import type { ExchangeRate, Store } from "@/types/database";

export interface ResolvedRate {
  rate: number | null;
  source: "manual" | "bcv_auto" | "none";
  updatedAt: string | null;
}

export function resolveStoreBcvRate(
  store: Pick<Store, "bcv_override_active" | "bcv_override_rate">,
  latestAutoRate: ExchangeRate | null
): ResolvedRate {
  if (
    store.bcv_override_active &&
    store.bcv_override_rate !== null &&
    Number(store.bcv_override_rate) > 0
  ) {
    return {
      rate: Number(store.bcv_override_rate),
      source: "manual",
      updatedAt: null,
    };
  }

  if (latestAutoRate && Number(latestAutoRate.rate) > 0) {
    return {
      rate: Number(latestAutoRate.rate),
      source: "bcv_auto",
      updatedAt: latestAutoRate.fetched_at,
    };
  }

  return {
    rate: null,
    source: "none",
    updatedAt: null,
  };
}

export function formatBs(usdPrice: number, rate: number): string {
  const bs = Math.round(usdPrice * rate * 100) / 100;
  return bs.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatUsd(usdPrice: number): string {
  return usdPrice.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Consulta la tasa oficial del BCV desde API pública confiable con timeout corto.
 */
export async function fetchOfficialBcvRate(): Promise<{
  rate: number;
  effectiveDate: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Error al consultar tasa BCV (HTTP ${res.status})`);
    }

    const data = (await res.json()) as {
      promedio?: number;
      fechaActualizacion?: string;
    };

    const rate = Number(data.promedio);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error("La respuesta de tasa BCV no contiene un valor válido.");
    }

    const effectiveDate = data.fechaActualizacion
      ? data.fechaActualizacion.slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    return { rate, effectiveDate };
  } finally {
    clearTimeout(timeout);
  }
}

export async function syncBcvRateToDb(): Promise<ExchangeRate> {
  const { rate, effectiveDate } = await fetchOfficialBcvRate();
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("exchange_rates")
    .insert({
      source: "bcv_auto",
      rate,
      effective_date: effectiveDate,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error("No se pudo guardar la tasa BCV en la base de datos.");
  }

  return data as ExchangeRate;
}
