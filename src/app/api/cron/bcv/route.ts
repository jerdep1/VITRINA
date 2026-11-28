import { NextResponse, type NextRequest } from "next/server";
import { syncBcvRateToDb } from "@/lib/bcv";

async function handleCron(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const saved = await syncBcvRateToDb();
    return NextResponse.json({ ok: true, exchangeRate: saved });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al sincronizar tasa BCV.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleCron(request);
}

export async function POST(request: NextRequest) {
  return handleCron(request);
}
