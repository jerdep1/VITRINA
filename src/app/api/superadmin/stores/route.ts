import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSuperAdminEmail } from "@/lib/superadmin";
import type { StorePlan } from "@/types/database";

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isSuperAdminEmail(user.email)) {
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 });
  }

  const body = (await request.json()) as {
    storeId?: string;
    plan?: StorePlan;
    hide_branding?: boolean;
  };

  if (!body.storeId) {
    return NextResponse.json(
      { error: "Falta storeId." },
      { status: 400 }
    );
  }

  const patch: Record<string, unknown> = {};
  if (body.plan === "free" || body.plan === "pro") {
    patch.plan = body.plan;
  }
  if (typeof body.hide_branding === "boolean") {
    patch.hide_branding = body.hide_branding;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json(
      { error: "No hay cambios válidos para aplicar." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("stores")
    .update(patch)
    .eq("id", body.storeId)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: `No se pudo actualizar la tienda: ${error?.message ?? "error"}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, store: data });
}
