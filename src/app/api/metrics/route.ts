import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeTerm(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 50);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      storeId?: string;
      type?: "view" | "whatsapp_click" | "missed_search";
      term?: string;
    };

    const storeId = body.storeId?.trim() ?? "";
    if (!UUID_RE.test(storeId)) {
      return NextResponse.json({ error: "storeId inválido" }, { status: 400 });
    }

    const admin = createAdminClient();
    const today = new Date().toISOString().slice(0, 10);

    if (body.type === "view" || body.type === "whatsapp_click") {
      const { data: existing } = await admin
        .from("store_metrics_daily")
        .select("views, whatsapp_clicks")
        .eq("store_id", storeId)
        .eq("metric_date", today)
        .maybeSingle();

      if (existing) {
        await admin
          .from("store_metrics_daily")
          .update({
            views:
              body.type === "view" ? existing.views + 1 : existing.views,
            whatsapp_clicks:
              body.type === "whatsapp_click"
                ? existing.whatsapp_clicks + 1
                : existing.whatsapp_clicks,
          })
          .eq("store_id", storeId)
          .eq("metric_date", today);
      } else {
        await admin.from("store_metrics_daily").insert({
          store_id: storeId,
          metric_date: today,
          views: body.type === "view" ? 1 : 0,
          whatsapp_clicks: body.type === "whatsapp_click" ? 1 : 0,
        });
      }

      return NextResponse.json({ ok: true });
    }

    if (body.type === "missed_search") {
      const cleanTerm = normalizeTerm(body.term ?? "");
      if (cleanTerm.length < 3) {
        return NextResponse.json({ ok: true });
      }

      const { data: existingTerm } = await admin
        .from("store_missed_searches")
        .select("id, search_count")
        .eq("store_id", storeId)
        .eq("term", cleanTerm)
        .maybeSingle();

      if (existingTerm) {
        await admin
          .from("store_missed_searches")
          .update({
            search_count: existingTerm.search_count + 1,
            last_searched_at: new Date().toISOString(),
          })
          .eq("id", existingTerm.id);
      } else {
        await admin.from("store_missed_searches").insert({
          store_id: storeId,
          term: cleanTerm,
          search_count: 1,
        });
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Evento no soportado" }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
