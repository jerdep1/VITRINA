import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncBcvRateToDb } from "@/lib/bcv";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sesión requerida" }, { status: 401 });
  }

  try {
    const saved = await syncBcvRateToDb();
    return NextResponse.json({ ok: true, exchangeRate: saved });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo actualizar la tasa BCV.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
