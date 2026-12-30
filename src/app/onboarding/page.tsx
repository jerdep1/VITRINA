"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BRAND_CONFIG } from "@/config/brand";
import {
  normalizeWhatsAppNumber,
  slugify,
  STORE_CATEGORIES,
} from "@/lib/utils/store";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<string>(STORE_CATEGORIES[0]);
  const [whatsapp, setWhatsapp] = useState("");
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function checkStore() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: existingStore } = await supabase
        .from("stores")
        .select("id")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (existingStore) {
        router.replace("/admin");
        return;
      }

      const metaPhone = user.user_metadata?.phone;
      if (typeof metaPhone === "string" && metaPhone) {
        setWhatsapp(metaPhone);
      }

      setCheckingExisting(false);
    }

    checkStore();
  }, [router]);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanSlug = slugify(slug);
    const cleanPhone = normalizeWhatsAppNumber(whatsapp);

    if (!cleanSlug || cleanSlug.length < 3) {
      setError("El enlace de tu tienda debe tener al menos 3 caracteres válidos.");
      return;
    }

    if (cleanPhone.length < 10) {
      setError("Ingresa un número de WhatsApp válido (ej. 04121234567).");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: slugTaken } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (slugTaken) {
        setError("Ese enlace ya está en uso. Prueba con otro nombre o agrega tu ciudad.");
        return;
      }

      const { data: createdStore, error: insertError } = await supabase
        .from("stores")
        .insert({
          owner_id: user.id,
          name: name.trim(),
          slug: cleanSlug,
          category,
          whatsapp_number: cleanPhone,
          primary_color: BRAND_CONFIG.defaultPrimaryColor,
        })
        .select("id")
        .single();

      if (insertError || !createdStore) {
        setError(
          `No se pudo crear la tienda: ${insertError?.message ?? "error"} (${
            insertError?.code ?? "error"
          })`
        );
        return;
      }

      // Si el usuario armó productos en la demo interactiva de la portada, importarlos automáticamente
      try {
        const rawDraft = localStorage.getItem("vitrina_demo_draft");
        if (rawDraft) {
          const draftItems = JSON.parse(rawDraft) as Array<{
            name: string;
            price_usd: number;
            sku: string | null;
            detail: string | null;
          }>;
          if (Array.isArray(draftItems) && draftItems.length > 0) {
            const toInsert = draftItems
              .slice(0, BRAND_CONFIG.freeProductLimit)
              .map((item) => ({
                store_id: createdStore.id,
                name: item.name,
                price_usd: item.price_usd,
                sku: item.sku,
                description: item.detail,
                category: "General",
                is_available: true,
                attributes: {},
              }));
            await supabase.from("products").insert(toInsert);
          }
          localStorage.removeItem("vitrina_demo_draft");
        }
      } catch {
        // Ignorar si falla la carga opcional del borrador demo
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Error de conexión al guardar tu tienda.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingExisting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-600">
        Verificando tu cuenta...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3.5">
          <img
            src="/mascot-vitri.jpg"
            alt="Vitri, asistente de Vitrina"
            className="h-14 w-14 shrink-0 rounded-2xl border border-emerald-100 object-cover shadow-xs"
          />
          <div>
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-lg">
              <Store className="h-5 w-5" />
              <span>Configura tu tienda</span>
            </div>
            <p className="mt-0.5 text-sm text-slate-600">
              Completa estos datos básicos para activar tu catálogo en {BRAND_CONFIG.name}.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="storeName" className="block text-sm font-medium text-slate-700">
              Nombre del comercio
            </label>
            <input
              id="storeName"
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ej. Ferretería El Tornillo"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="storeSlug" className="block text-sm font-medium text-slate-700">
              Enlace de tu catálogo
            </label>
            <div className="mt-1 flex rounded-xl border border-slate-300 overflow-hidden focus-within:border-emerald-600">
              <span className="bg-slate-100 px-3 py-2.5 text-xs sm:text-sm text-slate-500 border-r border-slate-300">
                /tienda/
              </span>
              <input
                id="storeSlug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="ferreteria-el-tornillo"
                className="w-full px-3 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700">
              Rubro principal
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {STORE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-slate-700">
              WhatsApp para recibir pedidos
            </label>
            <input
              id="whatsapp"
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="04121234567"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <p className="mt-1 text-xs text-slate-500">
              Se convertirá automáticamente al formato internacional (+58).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Creando tienda..." : "Crear mi catálogo"}
          </button>
        </form>
      </div>
    </div>
  );
}
