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
import { BRAND_CONFIG, getProWhatsAppUrl } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";
import { InteractiveCatalogDemo } from "@/components/InteractiveCatalogDemo";

const HIGHLIGHTS = [
  {
    icon: RefreshCw,
    title: "Tasas al día automáticas",
    description:
      "Trabaja con Dólar BCV, Euro BCV, USDT o tu propia tasa manual y muestra el monto en Bolívares al instante.",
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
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
              className="rounded-xl bg-[#059669] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#047857]"
            >
              Crear tienda
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero con degradado radial esmeralda muy sutil */}
        <section
          className="relative overflow-hidden"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 65% 55% at 20% 25%, rgba(16, 185, 129, 0.08), transparent 70%)",
          }}
        >
          <div className="mx-auto max-w-5xl px-4 pt-12 pb-14 sm:pt-16">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46]">
                  <span className="h-2 w-2 rounded-full bg-[#059669]" />
                  Para comercios en Venezuela
                </span>

                <h1 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-5xl leading-[1.1]">
                  {BRAND_CONFIG.tagline}
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {BRAND_CONFIG.subtitle} Deja de pasar listas largas por chat o recalcular
                  precios cada mañana: comparte un enlace liviano que abre rápido hasta con pocos megas.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/registro"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#059669] px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#047857]"
                  >
                    Crear mi catálogo gratis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Ya tengo cuenta
                  </Link>
                </div>

                {/* Rubros discretos */}
                <div className="mt-7 flex flex-wrap gap-2">
                  {SECTORS.map((sector) => (
                    <span
                      key={sector}
                      className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-[13px] font-medium text-[#475569]"
                    >
                      {sector}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tarjeta demo elevada de Ferretería Central */}
              <div className="lg:col-span-5">
                <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#065F46] text-xs font-bold text-white">
                        FC
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Ferretería Central
                        </p>
                        <div className="mt-0.5 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#065F46]">
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#059669]" />
                          </span>
                          <span>Precios al día · En línea</span>
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#E2E8F0] bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      USD / Bs
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    <div className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] p-3.5">
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          Taladro Percutor 20V
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          SKU: DW-20V · Marca: DeWalt
                        </p>
                      </div>
                      <div className="text-right" style={{ fontVariantNumeric: "tabular-nums" }}>
                        <p className="text-sm font-extrabold text-[#065F46] tabular-nums">
                          $85.00
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                          Bs. 4.420,00
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] p-3.5">
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          Bombillo LED 12W
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Luz Fría · Garantía 6 meses
                        </p>
                      </div>
                      <div className="text-right" style={{ fontVariantNumeric: "tabular-nums" }}>
                        <p className="text-sm font-extrabold text-[#065F46] tabular-nums">
                          $2.50
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                          Bs. 130,00
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#059669] px-4 py-3 text-white">
                    <span className="text-xs font-medium">
                      2 productos ·{" "}
                      <strong className="tabular-nums">$87.50</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <MessageCircle className="h-3.5 w-3.5" />
                      Pedir por WhatsApp
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Demo interactiva sin registro */}
        <InteractiveCatalogDemo />

        {/* Beneficios */}
        <section className="border-t border-[#E2E8F0] bg-white py-14">
          <div className="mx-auto max-w-5xl px-4">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Todo lo que necesitas para vender sin complicaciones
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Empieza gratis con hasta 20 productos y actualiza tus precios en segundos.
              </p>
            </div>

            <div className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-3.5">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bloque de cierre en modo oscuro */}
            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-[#0F172A] px-6 py-7 text-white sm:px-8">
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-400/30">
                  Cupos limitados · Primeras 50 personas
                </span>
                <p
                  className="text-lg font-bold sm:text-xl"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  ¿Listo para tener tu enlace propio?
                </p>
                <p className="flex items-center gap-2 text-xs text-slate-300">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <span>
                    Gratis hasta 20 productos · <strong>Plan Pro: $10 pago único</strong>{" "}
                    para los primeros 50 (después <strong>$5/mes</strong>)
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/registro"
                  className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-[#059669] hover:text-white"
                >
                  Comenzar gratis
                </Link>
                <a
                  href={getProWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4 text-[#10B981]" />
                  <span>{BRAND_CONFIG.proCtaLabel}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-7 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-5xl px-4 space-y-2.5">
          <p>
            {BRAND_CONFIG.name} — Catálogos digitales rápidos para comercios en Venezuela.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500">
            <Link href="/terminos" className="hover:text-slate-800 hover:underline">
              Términos y Condiciones
            </Link>
            <span>·</span>
            <Link href="/privacidad" className="hover:text-slate-800 hover:underline">
              Política de Privacidad
            </Link>
            <span>·</span>
            <Link href="/cookies" className="hover:text-slate-800 hover:underline">
              Política de Cookies
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
