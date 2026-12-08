import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${BRAND_CONFIG.name}`,
  description: `Términos y condiciones de uso de la plataforma ${BRAND_CONFIG.name}.`,
};

export default function TermsPage() {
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
              Términos y Condiciones de Uso
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Última actualización: Diciembre 2026
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              1. Naturaleza del servicio
            </h2>
            <p>
              <strong>{BRAND_CONFIG.name}</strong> es una plataforma tecnológica (micro-SaaS) que permite a comercios, emprendedores y distribuidores crear y compartir un catálogo digital informativo con enlace a su propio número de WhatsApp.
            </p>
            <p>
              <strong>{BRAND_CONFIG.name} no es una tienda en línea, pasarela de pagos ni intermediario comercial.</strong> Toda negociación, pago, facturación, garantía o entrega ocurre de forma directa y exclusiva entre el comercio anunciante y su comprador final.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              2. Responsabilidad exclusiva de cada comercio
            </h2>
            <p>
              Cada usuario que registra una tienda en {BRAND_CONFIG.name} declara ser mayor de edad y único responsable de:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>La veracidad, legalidad, disponibilidad, imágenes y precios de los productos publicados en su catálogo.</li>
              <li>La configuración de tasas de conversión y descuentos que decida mostrar o aplicar en su cuenta.</li>
              <li>El cumplimiento de las obligaciones comerciales, tributarias y de protección al consumidor vigentes en su jurisdicción.</li>
              <li>La atención al cliente, cobro, reembolsos y entrega de los pedidos recibidos a través de WhatsApp.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              3. Uso aceptable y contenidos prohibidos
            </h2>
            <p>
              Queda estrictamente prohibido utilizar {BRAND_CONFIG.name} para publicar productos o servicios ilícitos, fraudulentos, falsificaciones engañosas, sustancias prohibidas, armas, contenido para adultos no autorizado o suplantación de identidad de terceros. {BRAND_CONFIG.name} se reserva el derecho de suspender o eliminar sin previo aviso cualquier catálogo que infrinja estas normas.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              4. Planes, límites y pagos
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Plan Free:</strong> gratuito, permite publicar hasta {BRAND_CONFIG.freeProductLimit} productos e incluye la atribución &ldquo;Creado con {BRAND_CONFIG.name}&rdquo;.
              </li>
              <li>
                <strong>Plan Pro:</strong> desbloquea productos ilimitados, ocultamiento de marca en el catálogo/PDF e inteligencia de búsquedas sin resultados. La oferta promocional de pago único de $10 USD aplica exclusivamente para los primeros 50 comercios activados; posteriormente el Plan Pro opera bajo modalidad de suscripción mensual de $5 USD/mes.
              </li>
              <li>
                Los pagos de activación del Plan Pro no son reembolsables una vez habilitados los beneficios en la cuenta del comercio.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              5. Disponibilidad y limitación de responsabilidad
            </h2>
            <p>
              {BRAND_CONFIG.name} realiza sus mejores esfuerzos técnicos para mantener el servicio operativo 24/7 y las referencias de tasas sincronizadas, pero el servicio se ofrece &ldquo;tal cual&rdquo; sin garantía frente a caídas de proveedores externos (redes móviles, WhatsApp, servicios en la nube o APIs de terceros). En ningún caso {BRAND_CONFIG.name} será responsable por pérdidas indirectas, lucro cesante o disputas entre compradores y comercios.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              6. Modificaciones
            </h2>
            <p>
              Podemos actualizar estos términos periódicamente para reflejar mejoras del servicio o requisitos legales. El uso continuado de la plataforma implica la aceptación de la versión vigente.
            </p>
          </section>
        </article>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-5 text-center text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/privacidad" className="hover:underline">
            Política de Privacidad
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
