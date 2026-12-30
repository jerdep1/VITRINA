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
import { formatBs, getLiveLandingBcvRate } from "@/lib/bcv";
import { getProOfferStats } from "@/lib/pro-spots";

export const revalidate = 300;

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

export default async function HomePage() {
  const [liveBcvRate, proStats] = await Promise.all([
    getLiveLandingBcvRate(),
    getProOfferStats(),
  ]);
  const proProgressPercent = Math.min(
    100,
    Math.round((proStats.used / proStats.limit) * 100)
  );
  const formattedBcvRate = liveBcvRate.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Barra superior delgada con tasa BCV en vivo */}
      <div className="bg-[#065F46] px-3 py-1.5 text-center text-[11px] font-medium text-emerald-50 sm:text-xs">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300" />
          <span>
            Tasa BCV hoy:{" "}
            <strong className="font-bold text-white tabular-nums">
              Bs. {formattedBcvRate}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>Tu catálogo se actualiza solo</span>
        </span>
      </div>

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
                          Bs. {formatBs(85, liveBcvRate)}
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
                          Bs. {formatBs(2.5, liveBcvRate)}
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
        <InteractiveCatalogDemo sampleRate={liveBcvRate} />

        {/* Sección Antes y Después */}
        <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-12 sm:py-14">
          <div className="mx-auto max-w-5xl px-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Así vendes hoy vs. así vendes con Vitrina
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Pasa de responder precios uno por uno a recibir pedidos ordenados listos para despachar.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Columna izquierda: Hoy por chat */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <span className="text-sm font-bold text-slate-800">
                      Hoy por chat
                    </span>
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 border border-red-200/70">
                      Desgaste diario
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      { msg: "¿Precio?", time: "9:12 a.m.", count: 3 },
                      { msg: "¿Y en bolívares cuánto sale?", time: "9:15 a.m.", count: 2 },
                      { msg: "¿A qué tasa estás trabajando hoy?", time: "9:19 a.m.", count: 1 },
                      { msg: "Mándame la lista otra vez", time: "9:24 a.m.", count: 4 },
                    ].map((chat) => (
                      <div
                        key={chat.msg}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-slate-700">
                            {chat.msg}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            Cliente · {chat.time}
                          </p>
                        </div>
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-red-100 px-1.5 text-[10px] font-bold text-red-700">
                          {chat.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                  Recalculando precios a mano cada mañana y respondiendo lo mismo 40 veces al día.
                </p>
              </div>

              {/* Columna derecha: Con Vitrina */}
              <div className="flex flex-col justify-between rounded-2xl border-2 border-[#059669]/40 bg-white p-5 shadow-[0_12px_30px_rgba(5,150,105,0.08)]">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-3">
                    <span className="text-sm font-bold text-[#065F46]">
                      Con Vitrina
                    </span>
                    <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                      Pedido listo
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl border border-emerald-200/80 bg-[#ECFDF5]/60 p-3.5 text-xs text-slate-800 space-y-2">
                    <p className="font-bold text-[#065F46]">
                      Hola Ferretería Central, quiero hacer este pedido:
                    </p>
                    <div className="space-y-1 text-slate-700 tabular-nums">
                      <p>1. 1x Taladro Percutor 20V — $85.00</p>
                      <p>2. 2x Bombillo LED 12W — $5.00</p>
                    </div>
                    <div className="border-t border-emerald-200/80 pt-2 space-y-0.5 tabular-nums">
                      <p className="font-bold text-slate-900">
                        Total USD: $90.00
                      </p>
                      <p className="font-semibold text-[#065F46]">
                        Total Bs: Bs. {formatBs(90, liveBcvRate)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Tasa del día: Bs. {formattedBcvRate} · Delivery · Pago Móvil
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#065F46]">
                  Mandan un solo link y el cliente te escribe solo para confirmar y pagar.
                </p>
              </div>
            </div>
          </div>
        </section>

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
            <div className="mt-14 flex flex-wrap items-center justify-between gap-5 rounded-[24px] bg-[#0F172A] px-6 py-7 text-white sm:px-8">
              <div className="flex items-start gap-4 max-w-xl">
                <img
                  src="/mascot-vitri.jpg"
                  alt="Vitri, mascota de Vitrina"
                  className="hidden sm:block h-16 w-16 shrink-0 rounded-2xl border border-emerald-400/30 object-cover shadow-md"
                />
                <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-400/30 tabular-nums">
                  {proStats.isFoundingOpen
                    ? `Cupos limitados · Quedan ${proStats.remaining} de ${proStats.limit} a $10 pago único`
                    : `Cupos de lanzamiento agotados (${proStats.limit}/${proStats.limit}) · Plan Pro $5/mes`}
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
                    {proStats.isFoundingOpen ? (
                      <>
                        Gratis hasta 20 productos · <strong>Plan Pro: $10 pago único</strong>{" "}
                        para los primeros 50 (después <strong>$5/mes</strong>)
                      </>
                    ) : (
                      <>
                        Gratis hasta 20 productos · <strong>Plan Pro: $5/mes</strong>{" "}
                        con productos ilimitados y sin marca
                      </>
                    )}
                  </span>
                </p>
                {proStats.isFoundingOpen && (
                  <div className="pt-1 space-y-1">
                    <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all"
                        style={{ width: `${Math.max(4, proProgressPercent)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {proStats.used} de {proStats.limit} cupos ocupados ·{" "}
                      <span className="text-amber-300 font-semibold">
                        quedan {proStats.remaining}
                      </span>
                    </p>
                  </div>
                )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/registro"
                  className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-[#059669] hover:text-white"
                >
                  Comenzar gratis
                </Link>
                <a
                  href={getProWhatsAppUrl(undefined, undefined, proStats.isFoundingOpen)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4 text-[#10B981]" />
                  <span>
                    {proStats.isFoundingOpen
                      ? BRAND_CONFIG.proCtaLabel
                      : "Hazte Pro por $5/mes"}
                  </span>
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
