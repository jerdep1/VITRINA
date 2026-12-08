import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: `Política de Privacidad — ${BRAND_CONFIG.name}`,
  description: `Cómo protegemos y tratamos los datos en ${BRAND_CONFIG.name}.`,
};

export default function PrivacyPage() {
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
              Política de Privacidad
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Última actualización: Diciembre 2026
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              1. Datos que recopilamos
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Comercios registrados:</strong> nombre y apellido, correo electrónico, número de teléfono/WhatsApp, contraseña cifrada, datos públicos del comercio (nombre, logo, enlace y catálogo de productos).
              </li>
              <li>
                <strong>Visitantes y compradores de catálogos:</strong> no exigimos registro para ver catálogos. El carrito y el nombre opcional al hacer un pedido se guardan localmente en el dispositivo del comprador y se envían directamente por WhatsApp al comercio elegido. Solo registramos contadores agregados de visitas, clics a WhatsApp y términos buscados sin resultados para estadísticas del comercio.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              2. Finalidad del tratamiento
            </h2>
            <p>Utilizamos la información de los comercios registrados para:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Crear, alojar y proteger el acceso a su panel administrativo y catálogo público.</li>
              <li>Brindar soporte técnico, gestionar activaciones del Plan Pro y enviar novedades relevantes sobre nuevas herramientas o actualizaciones de {BRAND_CONFIG.name}.</li>
              <li>Procesar listas de precios pegadas voluntariamente en el importador con Inteligencia Artificial para estructurarlas en su tienda.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              3. Proveedores e infraestructura
            </h2>
            <p>
              No vendemos tus datos personales a terceros. Operamos sobre proveedores de infraestructura en la nube con cifrado en tránsito (HTTPS/TLS), incluyendo Supabase (base de datos PostgreSQL, autenticación y almacenamiento de imágenes), Netlify/CDN (entrega web) y Google Gemini API (únicamente cuando el comercio utiliza el importador asistido por IA).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              4. Tus derechos y eliminación de cuenta
            </h2>
            <p>
              Como titular de una tienda puedes editar o eliminar tus productos e imágenes en cualquier momento desde tu panel <code>/admin</code>, así como solicitar la baja definitiva de tu cuenta y datos de contacto escribiendo a nuestro canal oficial de soporte por WhatsApp.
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
          <Link href="/cookies" className="hover:underline">
            Política de Cookies
          </Link>
        </div>
      </footer>
    </div>
  );
}
