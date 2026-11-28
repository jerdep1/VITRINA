import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  MessageCircle,
  RefreshCw,
  Search,
  Sparkles,
  Store,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";

const FEATURES = [
  {
    icon: RefreshCw,
    title: "Tasa BCV automática",
    description:
      "Tus precios en USD se convierten automáticamente a Bolívares todos los días, con opción de ajuste manual de emergencia.",
  },
  {
    icon: MessageCircle,
    title: "Pedidos directos a WhatsApp",
    description:
      "Carrito ligero que arma un resumen claro con productos, cantidades, total en USD y total en Bs listo para enviar.",
  },
  {
    icon: Sparkles,
    title: "Importador con IA",
    description:
      "Pega tu lista de WhatsApp o sube un CSV/Excel y la IA organiza precios, categorías y atributos sin duplicar.",
  },
  {
    icon: Search,
    title: "Buscador instantáneo",
    description:
      "Tus clientes encuentran productos por nombre, SKU, talla, marca o modelo sin importar el orden de las palabras.",
  },
  {
    icon: Store,
    title: "Adaptado a tu rubro",
    description:
      "Elige entre Vista Cuadrícula con fotos o Vista Lista Compacta para ferreterías, repuestos o mayoristas.",
  },
  {
    icon: FileText,
    title: "Lista PDF del día",
    description:
      "Descarga en un toque el catálogo actualizado en PDF con tu logo, fecha y tasa vigente para compartir por grupos.",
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
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size="md" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Entrar
            </Link>
            <Link
              href="/registro"
              className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Crear tienda
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-12 pb-10 text-center sm:pt-16">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Hecho para comercios en Venezuela
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {BRAND_CONFIG.tagline}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            {BRAND_CONFIG.subtitle} Publica tus productos en minutos, olvídate de recalcular
            precios todos los días y carga rápido incluso en datos móviles.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/registro"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 sm:w-auto"
            >
              Crear mi catálogo gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
            >
              Ya tengo cuenta
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {SECTORS.map((sector) => (
              <span
                key={sector}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600"
              >
                {sector}
              </span>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-base font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        {BRAND_CONFIG.name} — {BRAND_CONFIG.tagline}.
      </footer>
    </div>
  );
}
