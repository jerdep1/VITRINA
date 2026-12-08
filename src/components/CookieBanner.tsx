"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "vitrina_cookie_consent";

export function CookieBanner() {
  const pathname = usePathname();

  const consent = useSyncExternalStore(
    (onStoreChange) => {
      const handler = () => onStoreChange();
      window.addEventListener("storage", handler);
      window.addEventListener("vitrina-consent-change", handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener("vitrina-consent-change", handler);
      };
    },
    () => {
      try {
        return localStorage.getItem(STORAGE_KEY) ?? "";
      } catch {
        return "accepted";
      }
    },
    () => "accepted"
  );

  // En los catálogos públicos /tienda/[slug] evitamos estorbar la barra de compra con banners
  if (consent === "accepted" || pathname?.startsWith("/tienda/")) {
    return null;
  }

  function handleAccept() {
    try {
      localStorage.setItem(STORAGE_KEY, "accepted");
      window.dispatchEvent(new Event("vitrina-consent-change"));
    } catch {
      // Ignorar si localStorage está restringido
    }
  }

  return (
    <div className="fixed inset-x-3 bottom-14 z-50 mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-[0_12px_32px_rgba(15,23,42,0.12)] backdrop-blur sm:bottom-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex-1 min-w-[210px] text-xs leading-relaxed text-slate-600">
          Usamos únicamente cookies esenciales para tu sesión y funcionamiento del catálogo (sin rastreo publicitario). Consulta nuestra{" "}
          <Link href="/cookies" className="font-semibold text-[#065F46] hover:underline">
            Política de Cookies
          </Link>{" "}
          y{" "}
          <Link href="/privacidad" className="font-semibold text-[#065F46] hover:underline">
            Privacidad
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={handleAccept}
          className="shrink-0 rounded-xl bg-[#059669] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#047857]"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
