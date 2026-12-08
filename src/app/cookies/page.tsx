import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: `Política de Cookies — ${BRAND_CONFIG.name}`,
  description: `Uso de cookies técnicas y almacenamiento local en ${BRAND_CONFIG.name}.`,
};

export default function CookiesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size="md" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Volver</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <article className="rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Política de Cookies y Almacenamiento Local
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Última actualización: Diciembre 2026
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              1. Uso mínimo y sin rastreo publicitario
            </h2>
            <p>
              En <strong>{BRAND_CONFIG.name}</strong> priorizamos la velocidad y la privacidad. <strong>No utilizamos cookies publicitarias invasivas de terceros</strong> ni vendemos perfiles de navegación. Únicamente empleamos cookies técnicas esenciales y almacenamiento local del navegador (<code>localStorage</code> y <code>sessionStorage</code>) necesarios para que la aplicación funcione correctamente.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              2. Detalle de lo que almacenamos en tu navegador
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Cookies de sesión (Supabase Auth):</strong> mantienen iniciada de forma segura la sesión del dueño del comercio cuando administra su catálogo en <code>/admin</code>.
              </li>
              <li>
                <strong>Carrito de compras (<code>vitrina_cart_*</code>):</strong> guarda temporalmente en tu teléfono los productos que seleccionaste en una tienda para que no pierdas tu pedido si recargas la página.
              </li>
              <li>
                <strong>Nombre del comprador (<code>vitrina_buyer_name</code>):</strong> recuerda opcionalmente tu nombre al finalizar pedidos para ahorrarte tiempo en futuras compras.
              </li>
              <li>
                <strong>Preferencia de aviso de cookies (<code>vitrina_cookie_consent</code>):</strong> recuerda que ya cerraste o aceptaste el banner informativo.
              </li>
              <li>
                <strong>Control de sesión de métricas (<code>sessionStorage</code>):</strong> evita contar dos veces la misma visita o búsqueda durante una misma sesión abierta.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              3. Cómo gestionarlas o borrarlas
            </h2>
            <p>
              Puedes eliminar las cookies y los datos de sitios web en cualquier momento desde la configuración de tu navegador móvil o de escritorio. Ten en cuenta que si bloqueas las cookies esenciales, no podrás mantener tu sesión abierta en el panel administrativo.
            </p>
          </section>
        </article>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-5 text-center text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/terminos" className="hover:underline">
            Términos y Condiciones
          </Link>
          <span>·</span>
          <Link href="/privacidad" className="hover:underline">
            Política de Privacidad
          </Link>
        </div>
      </footer>
    </div>
  );
}
