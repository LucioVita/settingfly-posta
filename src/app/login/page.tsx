"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Bot,
  CalendarCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { PLAN_LIMITS, PlanKey, formatArs, isPlanKey } from "@/lib/plans";

function LoginFormContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const rawPlan = (searchParams.get("plan") || "").toLowerCase();
  const selectedPlan: PlanKey | null = isPlanKey(rawPlan) ? rawPlan : null;
  const selectedPlanConfig = selectedPlan ? PLAN_LIMITS[selectedPlan] : null;

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { name, email, password, plan: selectedPlan ?? "free" }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(
          data.error ||
            (mode === "register"
              ? "No se pudo crear la cuenta."
              : "Credenciales incorrectas.")
        );
        setIsLoading(false);
        return;
      }

      if (mode === "register") {
        const chosen: PlanKey = isPlanKey(data.selectedPlan) ? data.selectedPlan : "free";
        const isPaid = chosen !== "free";
        setSuccessMessage(
          isPaid
            ? `¡Cuenta creada! Te llevamos a activar el plan ${PLAN_LIMITS[chosen].name}...`
            : "¡Cuenta creada! Redirigiendo para configurar tu asistente virtual con IA..."
        );
        setTimeout(() => {
          window.location.href = isPaid
            ? `/dashboard?plan=${chosen}`
            : "/dashboard?onboarding=1";
        }, 450);
      } else {
        setSuccessMessage("¡Sesión iniciada! Redirigiendo a tu consola...");
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 400);
      }
    } catch {
      setErrorMessage("Error de conexión al servidor. Inténtalo de nuevo.");
      setIsLoading(false);
    }
  };

  const handleQuickDemo = () => {
    setMode("login");
    setEmail("admin@settingfly.com");
    setPassword("admin123456");
  };

  return (
    <div className="min-h-screen w-full bg-[#14161b] text-slate-100 font-sans flex flex-col justify-between relative overflow-hidden select-none">
      {/* Background Ambient Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#d4ff00]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#00f2fe]/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Top Navbar Minimal */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-settingfly-wordmark.png"
            alt="Settingfly"
            className="h-10 w-auto max-w-[180px] object-contain drop-shadow-md"
          />
        </Link>
        <Link
          href="/#precios"
          className="text-xs font-semibold text-slate-300 hover:text-[#d4ff00] transition-colors"
        >
          Ver precios
        </Link>
      </header>

      {/* Main Content Split */}
      <main className="w-full max-w-7xl mx-auto px-6 py-8 flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 z-10">
        {/* Left Side: Value Proposition */}
        <div className="flex-1 flex flex-col gap-6 max-w-xl text-left">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white tracking-tight leading-tight">
            El Asistente Virtual con IA de Instagram que{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4ff00] via-[#00f2fe] to-[#ff7a00]">
              agenda clientes
            </span>{" "}
            en piloto automático.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Convierte comentarios en Reels y mensajes directos en videollamadas cualificadas para tu agencia o negocio 24/7,
            con lenguaje natural y sin que tengas que redactar prompts complejos.
          </p>

          {/* 3 Key Benefits */}
          <div className="flex flex-col gap-3.5 pt-2">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#1a1d24]/70 border border-white/[0.06]">
              <div className="size-9 rounded-xl bg-[#d4ff00]/15 text-[#d4ff00] flex items-center justify-center border border-[#d4ff00]/30 shadow-neon-lime shrink-0">
                <Bot className="size-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white font-heading">Cualificación BANT en 3 preguntas</span>
                <span className="text-[11px] text-slate-400">
                  Filtra presupuesto y situación actual antes de enviar tu enlace de agenda.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#1a1d24]/70 border border-white/[0.06]">
              <div className="size-9 rounded-xl bg-[#00f2fe]/15 text-[#00f2fe] flex items-center justify-center border border-[#00f2fe]/30 shadow-neon-cyan shrink-0">
                <CalendarCheck className="size-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white font-heading">Entrega inteligente de Calendly</span>
                <span className="text-[11px] text-slate-400">
                  Resuelve objeciones frecuentes y entrega el enlace sólo con interés genuino.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#1a1d24]/70 border border-white/[0.06]">
              <div className="size-9 rounded-xl bg-[#ff7a00]/15 text-[#ff7a00] flex items-center justify-center border border-[#ff7a00]/30 shadow-neon-orange shrink-0">
                <ShieldCheck className="size-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white font-heading">Meta Graph API & Delay Antiban</span>
                <span className="text-[11px] text-slate-400">
                  Cadencia humana de 15 a 30s con Webhooks oficiales y base de datos aislada.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="w-full max-w-md bg-[#1a1d24]/90 backdrop-blur-2xl border border-white/[0.1] rounded-3xl p-8 shadow-2xl relative">
          <div className="flex items-center justify-center mb-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-settingfly.png"
              alt="Logotipo de Settingfly"
              className="h-12 w-auto max-w-[200px] object-contain drop-shadow-md"
            />
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 mb-5 rounded-2xl bg-[#14161b] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                mode === "login"
                  ? "bg-[#20242e] text-white border border-white/[0.08]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-colors ${
                mode === "register"
                  ? "bg-[#d4ff00] text-[#14161b]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          {/* Selected plan badge (visible in register mode) */}
          {mode === "register" && selectedPlanConfig && (
            <div className="mb-4 rounded-2xl bg-[#d4ff00]/[0.08] border border-[#d4ff00]/30 p-3.5 flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#d4ff00]">
                  Plan elegido
                </span>
                <span className="text-sm font-bold text-white">
                  {selectedPlanConfig.name} · {formatArs(selectedPlanConfig.priceArs)}{" "}
                  {selectedPlanConfig.trialDays
                    ? `ARS (${selectedPlanConfig.trialDays} días gratis)`
                    : "ARS/mes"}
                </span>
                <span className="text-[11px] text-slate-300">
                  {(selectedPlanConfig.maxAiRepliesPerMonth ?? 0).toLocaleString("es-AR")} respuestas IA incluidas
                  {selectedPlanConfig.trialDays ? "" : " / mes"}
                </span>
              </div>
              <Link
                href="/#precios"
                className="text-[11px] font-semibold text-[#00f2fe] hover:underline shrink-0"
              >
                Cambiar
              </Link>
            </div>
          )}

          <div className="text-center mb-5">
            <h2 className="text-xl font-heading font-extrabold text-white">
              {mode === "register" ? "Creá tu cuenta" : "Iniciar Sesión"}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {mode === "register"
                ? selectedPlanConfig && selectedPlanConfig.priceUsd > 0
                  ? "Después de registrarte completás el pago y la configuración de tu asistente virtual con IA."
                  : "Registrate en segundos y completá la configuración de tu asistente virtual con IA."
                : "Ingresa con tus credenciales para administrar tus asistentes virtuales con IA."}
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center gap-2 animate-shake">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-300">Nombre o Negocio</label>
                <div className="relative flex items-center">
                  <User className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Mi Agencia"
                    className="w-full bg-[#14161b] border border-white/[0.08] rounded-2xl pl-11 pr-4 py-3 text-xs text-white focus:outline-none focus:border-[#d4ff00] transition-colors placeholder:text-slate-500 font-medium"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Correo Electrónico</label>
              <div className="relative flex items-center">
                <Mail className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full bg-[#14161b] border border-white/[0.08] rounded-2xl pl-11 pr-4 py-3 text-xs text-white focus:outline-none focus:border-[#d4ff00] transition-colors placeholder:text-slate-500 font-medium"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Contraseña</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    className="text-[10px] font-mono text-[#00f2fe] hover:underline"
                  >
                    Rellenar datos demo
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="size-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "register" ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "register" ? "Mínimo 8 caracteres" : "Ingresa tu contraseña"}
                  className="w-full bg-[#14161b] border border-white/[0.08] rounded-2xl pl-11 pr-11 py-3 text-xs text-white focus:outline-none focus:border-[#d4ff00] transition-colors placeholder:text-slate-500 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-white p-0.5"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full py-3.5 rounded-2xl bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] font-heading font-extrabold text-xs uppercase tracking-wider shadow-neon-lime transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>
                {isLoading
                  ? "Procesando..."
                  : mode === "register"
                  ? "Crear Cuenta y Continuar"
                  : "Ingresar a mi Consola"}
              </span>
              <ArrowRight className="size-4" />
            </button>
          </form>

          {/* Footer note */}
          <div className="mt-6 pt-5 border-t border-white/[0.08] text-center">
            <span className="text-[11px] text-slate-400">
              {mode === "register" ? (
                <>
                  ¿Querés comparar planes?{" "}
                  <Link href="/#precios" className="text-[#d4ff00] font-bold hover:underline">
                    Ver los 4 precios
                  </Link>
                </>
              ) : (
                <>
                  ¿Aún no tienes cuenta?{" "}
                  <Link href="/#precios" className="text-[#d4ff00] font-bold hover:underline">
                    Elegí tu plan aquí
                  </Link>
                </>
              )}
            </span>
          </div>
        </div>
      </main>

      {/* Footer Minimal */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 text-center text-[11px] text-slate-500 font-mono z-10">
        © 2026 Settingfly.com • Desarrollado por{" "}
        <a
          href="https://guruweb.com.ar"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-[#00f2fe] transition-colors"
        >
          guruweb.com.ar
        </a>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#14161b] flex items-center justify-center text-slate-400 text-sm">
          Cargando...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
