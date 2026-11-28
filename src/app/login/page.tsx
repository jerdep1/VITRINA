"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/BrandLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (recoveryMode) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/actualizar-clave`,
          }
        );

        if (resetError) {
          setError("No se pudo enviar el correo de recuperación.");
          return;
        }

        setInfoMessage(
          "Te enviamos un enlace a tu correo para restablecer tu contraseña."
        );
        return;
      }

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Correo o contraseña incorrectos. Verifica tus datos.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <Link href="/" className="mb-6 flex items-center justify-center">
          <BrandLogo size="lg" />
        </Link>

        <h1 className="text-xl font-bold text-slate-900 text-center">
          {recoveryMode ? "Recuperar contraseña" : "Iniciar sesión"}
        </h1>
        <p className="mt-1 text-sm text-slate-600 text-center">
          {recoveryMode
            ? "Ingresa tu correo y te enviaremos un enlace de acceso"
            : "Administra tu catálogo y tasa BCV"}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@comercio.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          {!recoveryMode && (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryMode(true);
                    setError(null);
                    setInfoMessage(null);
                  }}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading
              ? "Procesando..."
              : recoveryMode
              ? "Enviar enlace de recuperación"
              : "Entrar a mi tienda"}
          </button>

          {recoveryMode && (
            <button
              type="button"
              onClick={() => {
                setRecoveryMode(false);
                setError(null);
                setInfoMessage(null);
              }}
              className="w-full text-center text-xs font-semibold text-slate-600 hover:underline"
            >
              Volver a iniciar sesión
            </button>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿Aún no tienes tienda?{" "}
          <Link href="/registro" className="font-semibold text-emerald-700 hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
