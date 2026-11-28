import Link from "next/link";
import { Store } from "lucide-react";

export default function StoreNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200 text-slate-500">
        <Store className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-xl font-bold text-slate-900">
        Tienda no encontrada
      </h1>
      <p className="mt-1 max-w-sm text-sm text-slate-600">
        Verifica que el enlace esté escrito correctamente o consulta con el comercio.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Ir al inicio
      </Link>
    </div>
  );
}
