import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  MessageCircle,
  RefreshCw,
  Search,
  Sparkles,
  Store,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";

const HIGHLIGHTS = [
  {
    icon: RefreshCw,
    title: "Tasa BCV al día",
    description:
      "Publica en dólares y muestra el monto en Bolívares actualizado automáticamente cada mañana.",
  },
  {
    icon: MessageCircle,
    title: "Pedido listo en WhatsApp",
    description:
      "Tu cliente arma su carrito y te llega un mensaje ordenado con cantidades, USD, Bs y nota.",
  },
  {
    icon: Sparkles,
    title: "Carga tus precios con IA",
    description:
      "Pega tu lista de WhatsApp o sube un Excel/CSV y el sistema organiza categorías y atributos.",
  },
  {
    icon: Search,
    title: "Búsqueda sin rodeos",
    description:
      "Encuentra por nombre, SKU, talla o marca aunque escriban las palabras en desorden.",
  },
  {
    icon: Store,
    title: "Diseñado a tu estilo",
    description:
      "Elige entre cuadrícula o lista compacta, portada, forma de tarjetas, logo y color.",
  },
  {
    icon: FileText,
    title: "PDF con tu marca",
    description:
      "Descarga la lista del día en PDF con fotos, tu logo y precios en USD para grupos de difusión.",
  },
];

const SECTORS = [
  "Ropa y Calzado",
  "Tecnología",
  "Alimentos",
  "Ferretería",
  "Repuestos",
  "Mayoristas",
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size="md" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Entrar
            </Link>
            <Link
              href="/registro"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700"
            >
              Crear tienda
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero asimétrico más natural */}
        <section className="mx-auto max-w-5xl px-4 pt-10 pb-12 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Para comercios en Venezuela
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
                {BRAND_CONFIG.tagline}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {BRAND_CONFIG.subtitle} Deja de pasar listas largas por chat o recalcular
                precios cada mañana: comparte un enlace liviano que abre rápido hasta con pocos megas.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/registro"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  Crear mi catálogo gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Ya tengo cuenta
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {SECTORS.map((sector) => (
                  <span
                    key={sector}
                    className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
                  >
                    {sector}
                  </span>
                ))}
              </div>
            </div>

            {/* Vista previa realista de cómo luce un catálogo */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-xs font-bold text-white">
                      FC
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Ferretería Central</p>
                      <p className="text-[11px] text-slate-500">Tasa BCV del día · En línea</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    USD / Bs
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <div>
                      <p className="text-xs font-bold text-slate-900">Taladro Percutor 20V</p>
                      <p className="text-[11px] text-slate-500">SKU: DW-20V · Marca: DeWalt</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-emerald-700 tabular-nums">$85.00</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">A tasa BCV</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <div>
                      <p className="text-xs font-bold text-slate-900">Bombillo LED 12W</p>
                      <p className="text-[11px] text-slate-500">Luz Fría · Garantía 6 meses</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-emerald-700 tabular-nums">$2.50</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">A tasa BCV</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-600 px-4 py-2.5 text-white">
                  <span className="text-xs font-medium">2 productos seleccionados</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Pedir por WhatsApp
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Beneficios con diseño limpio */}
        <section className="border-t border-slate-200/80 bg-white py-12">
          <div className="mx-auto max-w-5xl px-4">
            <div className="max-w-xl">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Todo lo que necesitas para vender sin complicaciones
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Empieza gratis con hasta 20 productos y actualiza tus precios en segundos.
              </p>
            </div>

            <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-900 px-6 py-6 text-white">
              <div className="space-y-1">
                <p className="text-base font-bold">¿Listo para tener tu enlace propio?</p>
                <p className="text-xs text-slate-300 flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Sin pasarelas complicadas · Directo a tu WhatsApp
                </p>
              </div>
              <Link
                href="/registro"
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                Comenzar gratis
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-6 text-center text-xs text-slate-500">
        {BRAND_CONFIG.name} — Catálogos digitales rápidos para comercios en Venezuela.
      </footer>
    </div>
  );
}
