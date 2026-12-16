import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import type { ExchangeRate, RateSource, Store } from "@/types/database";

export const FALLBACK_BCV_RATE = 932.09;

export interface LatestRatesMap {
  bcv_usd: ExchangeRate | null;
  bcv_eur: ExchangeRate | null;
  usdt: ExchangeRate | null;
}

export interface ResolvedRate {
  rate: number | null;
  source: RateSource | "manual" | "none";
  updatedAt: string | null;
}

export function buildLatestRatesMap(rows: ExchangeRate[]): LatestRatesMap {
  const map: LatestRatesMap = {
    bcv_usd: null,
    bcv_eur: null,
    usdt: null,
  };

  for (const row of rows) {
    if (
      (row.source === "bcv_usd" || row.source === "bcv_auto") &&
      !map.bcv_usd
    ) {
      map.bcv_usd = row;
    } else if (row.source === "bcv_eur" && !map.bcv_eur) {
      map.bcv_eur = row;
    } else if (row.source === "usdt" && !map.usdt) {
      map.usdt = row;
    }
  }

  return map;
}

export function resolveStoreBcvRate(
  store: Pick<
    Store,
    "bcv_override_active" | "bcv_override_rate" | "rate_source"
  >,
  ratesMap: LatestRatesMap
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

  const preferredSource: RateSource = store.rate_source ?? "bcv_usd";
  const chosen = ratesMap[preferredSource] ?? ratesMap.bcv_usd;

  if (chosen && Number(chosen.rate) > 0) {
    return {
      rate: Number(chosen.rate),
      source: preferredSource,
      updatedAt: chosen.fetched_at,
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

async function fetchSingleDolarApiRate(url: string): Promise<{
  rate: number;
  effectiveDate: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      promedio?: number;
      fechaActualizacion?: string;
    };

    const rate = Number(data.promedio);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error("Valor de tasa inválido.");
    }

    const effectiveDate = data.fechaActualizacion
      ? data.fechaActualizacion.slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    return { rate, effectiveDate };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Sincroniza en paralelo las 3 referencias (Dólar BCV, Euro BCV y USDT) en la tabla exchange_rates.
 */
export async function syncBcvRateToDb(): Promise<LatestRatesMap> {
  const endpoints: Array<{ source: RateSource; url: string }> = [
    { source: "bcv_usd", url: "https://ve.dolarapi.com/v1/dolares/oficial" },
    { source: "bcv_eur", url: "https://ve.dolarapi.com/v1/euros/oficial" },
    { source: "usdt", url: "https://ve.dolarapi.com/v1/dolares/paralelo" },
  ];

  const results = await Promise.allSettled(
    endpoints.map(async (ep) => {
      const fetched = await fetchSingleDolarApiRate(ep.url);
      return {
        source: ep.source,
        rate: fetched.rate,
        effective_date: fetched.effectiveDate,
      };
    })
  );

  const toInsert = results
    .filter(
      (
        r
      ): r is PromiseFulfilledResult<{
        source: RateSource;
        rate: number;
        effective_date: string;
      }> => r.status === "fulfilled"
    )
    .map((r) => r.value);

  if (toInsert.length === 0) {
    throw new Error("No se pudo consultar ninguna tasa en este momento.");
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("exchange_rates")
    .insert(toInsert)
    .select("*");

  if (error || !data) {
    throw new Error("No se pudieron guardar las tasas en la base de datos.");
  }

  return buildLatestRatesMap(data as ExchangeRate[]);
}

/**
 * Obtiene la tasa Dólar BCV más reciente para la landing page desde Supabase
 * (o ve.dolarapi.com como respaldo) con fallback seguro.
 */
export async function getLiveLandingBcvRate(): Promise<number> {
  try {
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      const supabase = createPublicClient();
      const { data } = await supabase
        .from("exchange_rates")
        .select("rate")
        .in("source", ["bcv_usd", "bcv_auto"])
        .order("fetched_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const dbRate = Number(data?.rate);
      if (Number.isFinite(dbRate) && dbRate > 0) {
        return dbRate;
      }
    }
  } catch {
    // Continuar con respaldo HTTP si falla lectura en DB
  }

  try {
    const fetched = await fetchSingleDolarApiRate(
      "https://ve.dolarapi.com/v1/dolares/oficial"
    );
    if (Number.isFinite(fetched.rate) && fetched.rate > 0) {
      return fetched.rate;
    }
  } catch {
    // Usar fallback estático si la red externa no responde
  }

  return FALLBACK_BCV_RATE;
}
