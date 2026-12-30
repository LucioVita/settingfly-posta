"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Bot,
  Users,
  FlaskConical,
  Repeat,
  BarChart3,
  Calendar,
  Shield,
  Zap,
  Check,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import InstagramIntegrationBadge from "@/components/InstagramIntegrationBadge";
import { PLAN_LIMITS, PlanKey, formatArs } from "@/lib/plans";

function ContactForm({
  message,
  onMessageChange,
}: {
  message: string;
  onMessageChange: (value: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setSuccess(true);
        onMessageChange("");
        e.currentTarget.reset();
      } else {
        const err = await res.json();
        setError(err.error || "Error al enviar");
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="p-6 rounded-2xl bg-[#d4ff00]/10 border border-[#d4ff00]/30 text-center">
        <Check className="size-8 text-[#d4ff00] mx-auto mb-3" />
        <p className="text-[#d4ff00] font-bold">¡Solicitud recibida!</p>
        <p className="text-sm text-slate-300">Te contactaremos a la brevedad.</p>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4 rounded-2xl bg-[#1a1d24] border border-white/[0.06] p-6"
      onSubmit={handleSubmit}
      // @ts-expect-error WebMCP attributes for in-browser agents
      toolname="send_contact_request"
      tooldescription="Envía una solicitud de contacto, presupuesto o demostración a Settingfly."
    >
      {error && <p className="text-rose-400 text-sm mb-2">{error}</p>}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-slate-400 block mb-2">Nombre</label>
          <input
            type="text"
            name="name"
            required
            className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
            placeholder="Tu nombre"
          />
        </div>
        <div>
          <label className="text-sm text-slate-400 block mb-2">Correo</label>
          <input
            type="email"
            name="email"
            required
            className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
            placeholder="tu@email.com"
          />
        </div>
      </div>
      <div>
        <label className="text-sm text-slate-400 block mb-2">Nombre del negocio</label>
        <input
          type="text"
          name="businessName"
          className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
          placeholder="Nombre de tu empresa"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-slate-400 block mb-2">Instagram o Perfil</label>
          <input
            type="text"
            name="instagram"
            className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
            placeholder="@usuario"
          />
        </div>
        <div>
          <label className="text-sm text-slate-400 block mb-2">Teléfono</label>
          <input
            type="tel"
            name="phone"
            className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
            placeholder="+54 9 11 ..."
          />
        </div>
      </div>
      <div>
        <label className="text-sm text-slate-400 block mb-2">Mensaje</label>
        <textarea
          name="message"
          rows={4}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#d4ff00] transition-colors resize-none"
          placeholder="¿En qué podemos ayudarte?"
        ></textarea>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-2xl bg-[#d4ff00] text-[#14161b] font-bold text-base hover:shadow-neon-lime transition-shadow disabled:opacity-50"
      >
        {loading ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}

function InstagramIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function WhatsAppIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "WhatsApp", href: "#whatsapp" },
  { label: "Precios", href: "#precios" },
  { label: "FAQ", href: "#faq" },
];

const PLAN_ORDER: PlanKey[] = ["free", "starter", "pro", "agencia"];

const PLAN_FEATURES: Record<PlanKey, string[]> = {
  free: [
    "7 días de prueba gratis",
    "100 respuestas IA incluidas",
    "1 cuenta de Instagram",
    "CRM con 50 leads activos",
    "Simulador incluido",
  ],
  starter: [
    "1.000 respuestas IA / mes",
    "1 cuenta de Instagram",
    "CRM con 200 leads activos",
    "Asistente virtual con IA + simulador",
  ],
  pro: [
    "3.000 respuestas IA / mes",
    "Hasta 3 cuentas de Instagram",
    "Leads ilimitados + funnel",
    "Follow-ups + métricas",
  ],
  agencia: [
    "10.000 respuestas IA / mes",
    "Cuentas de Instagram ilimitadas",
    "Leads y perfiles ilimitados",
    "Soporte prioritario",
  ],
};

const FEATURES = [
  {
    icon: MessageCircle,
    title: "Un comentario. Un lead.",
    description:
      "Cada comentario en tus Reels y posts se convierte en un lead: respuesta pública + contenido por privado, según la palabra clave que tú definas.",
  },
  {
    icon: Bot,
    title: "Asistente virtual con IA 24/7",
    description:
      "Cualifica leads, maneja objeciones y agenda en lenguaje natural. Configura su tono y personalidad sin tocar una línea de código, en cualquier huso horario.",
  },
  {
    icon: Users,
    title: "CRM de leads",
    description:
      "Todos tus leads en un solo lugar: qué conversación lleva cada uno, en qué estado está y su historial completo de Instagram.",
  },
  {
    icon: FlaskConical,
    title: "Simulador antes de activar",
    description:
      "Prueba tu asistente virtual en conversaciones de prueba y ajusta sus instrucciones hasta que hable exactamente como quieres. Solo entonces pasa a producción.",
  },
  {
    icon: Repeat,
    title: "Follow-ups que nadie pierde",
    description:
      "Vuelve a contactar leads inactivos con mensajes programados, audios, enlaces o contenido que aporte valor y reavive la conversación.",
  },
  {
    icon: BarChart3,
    title: "Métricas por contenido",
    description:
      "Mira qué Reels y posts generan más leads y cuáles convierten mejor, para enfocar tu estrategia de contenido donde realmente da resultados.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: InstagramIcon,
    title: "Conecta tu Instagram",
    description:
      "Vinculas tus cuentas con la Graph API oficial de Meta. Sin riesgo de baneos ni accesos turbios: es la misma conexión que usan las herramientas aprobadas por Meta.",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "Configura tu asistente virtual con IA",
    description:
      "Le cuentas en lenguaje natural qué vende tu negocio, a quién busca y cómo quieres que hable. Lo pruebas en el simulador y lo activas cuando estés satisfecho.",
  },
  {
    number: "03",
    icon: Calendar,
    title: "Agenda en automático",
    description:
      "La IA recibe los comentarios y DMs de tus campañas, cualifica a cada lead y le manda el link de agenda. Tú solo entras a cerrar la videollamada.",
  },
];

const FAQS = [
  {
    q: "¿Es seguro? ¿La IA accede a mis DMs de Instagram?",
    a: "Usamos la integración oficial con la Graph API de Meta. No accedemos a tu cuenta por la puerta de atrás ni pedimos tu contraseña: la conexión es la misma que usan las herramientas aprobadas por Meta, por lo que tu cuenta no corre riesgo de baneo. Tus conversaciones son tuyas y no se comparten ni venden.",
  },
  {
    q: "¿Tengo que redactar prompts técnicos o saber de IA?",
    a: "No. Configuras tu asistente virtual en lenguaje natural: qué vende tu negocio, quiénes son tus leads y cómo quieres que hable (tono, emojis, dialecto). Lo pruebas en el simulador hasta que suene exactamente como quieres, y recién ahí lo activas.",
  },
  {
    q: "¿Puedo tomar el control de una conversación?",
    a: "Sí. En cualquier momento puedes pausar la IA en una conversación concreta y responder tú. La IA retoma cuando quieras, así que siempre tienes el control total.",
  },
  {
    q: "¿Y si la IA dice algo que no quiero que diga?",
    a: "Para eso existe el simulador: antes de activar el asistente virtual, lo pruebas con conversaciones reales de prueba y ves exactamente qué responde. Ajustas las instrucciones las veces que necesites y solo pasas a producción cuando estés conforme.",
  },
  {
    q: "¿La IA capta leads por sí sola?",
    a: "El sistema recoge, cualifica y agenda: toma los comentarios y mensajes que ya te llegan por tu contenido y campañas, y los convierte en llamadas agendadas. No hace publicidad ni capta tráfico: potenciar tu captación es responsabilidad de tu estrategia de contenido.",
  },
  {
    q: "¿Con qué herramientas agenda las llamadas?",
    a: "Puedes conectar tu Calendly (u otro sistema de reservas con link) para que la IA envíe el link de agenda solo a leads cualificados. También puede coordinar videollamadas por WhatsApp como alternativa.",
  },
  {
    q: "¿También hacen asistentes virtuales para WhatsApp?",
    a: "Sí. Además del asistente virtual con IA para Instagram, desarrollamos asistentes a medida para vender y atender por WhatsApp. Responden consultas 24/7, califican clientes, comparten catálogo, toman pedidos y derivan a una persona cuando hace falta. Es un servicio extra con presupuesto según lo que necesite tu negocio: contanos tu caso en el formulario de contacto.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="max-w-2xl mx-auto text-center flex flex-col gap-4">
      <span className="text-xs font-mono font-bold tracking-widest uppercase text-[#00f2fe]">
        {eyebrow}
      </span>
      <h2 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight leading-tight">
        {title}
      </h2>
      {description ? (
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">{description}</p>
      ) : null}
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-settingfly-icon.png"
        alt="Settingfly"
        className="h-9 w-9 rounded-lg object-contain"
      />
      <span className="font-heading font-extrabold text-lg tracking-tight text-white">
        Setting<span className="text-[#d4ff00]">fly</span>
      </span>
    </div>
  );
}

const WHATSAPP_MESSAGE =
  "Me interesa un asistente virtual a medida para vender y atender por WhatsApp. Mi negocio es: ";

export default function LandingPage() {
  const [contactMessage, setContactMessage] = useState("");

  const requestWhatsAppAssistant = () => {
    setContactMessage(WHATSAPP_MESSAGE);
    requestAnimationFrame(() => {
      document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  useEffect(() => {
    // WebMCP In-Browser Agent Tools registration
    if (typeof window !== "undefined" && "modelContext" in navigator) {
      try {
        const mc = (navigator as unknown as { modelContext?: { registerTool?: (tool: unknown) => void } }).modelContext;
        if (typeof mc?.registerTool === "function") {
          mc.registerTool({
            name: "get_settingfly_features",
            description: "Devuelve el resumen de características del Asistente Virtual con IA de Instagram de Settingfly.",
            inputSchema: { type: "object", properties: {} },
            execute: async () => ({
              platform: "Settingfly",
              capabilities: [
                "Automatización de comentarios en Reels y Posts",
                "Apertura de DM de cualificación en tiempo real",
                "Integración oficial con Meta Graph API",
                "Agendamiento automático de videollamadas con leads cualificados",
                "Detección y conmutación a Human Takeover",
              ],
              contactEmail: "contacto@settingfly.com",
            }),
          });

          mc.registerTool({
            name: "request_settingfly_quote",
            description: "Envía una solicitud de plan o demostración a Settingfly con datos de contacto.",
            inputSchema: {
              type: "object",
              properties: {
                name: { type: "string" },
                email: { type: "string" },
                businessName: { type: "string" },
                instagram: { type: "string" },
                phone: { type: "string" },
                message: { type: "string" },
              },
              required: ["name", "email"],
            },
            execute: async (args: Record<string, unknown>) => {
              const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(args),
              });
              return await res.json();
            },
          });
        }
      } catch (err) {
        console.warn("[WebMCP] Error registrando tools in-browser:", err);
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#14161b] text-slate-100 flex flex-col">
      {/* ===== Header ===== */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#14161b]/80 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <Link
            href="/login"
            className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#d4ff00] text-black text-sm font-bold hover:shadow-neon-lime transition-shadow"
          >
            Acceso
            <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* ===== Hero ===== */}
        <section className="relative overflow-hidden">
          {/* Ambient glows */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(closest-side, #00f2fe, transparent 70%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-10"
            style={{
              background:
                "radial-gradient(closest-side, #d4ff00, transparent 70%)",
            }}
          />

          <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-16 lg:pt-28 lg:pb-24 grid lg:grid-cols-[1.1fr_0.9fr] items-center gap-14">
            <div className="flex flex-col gap-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00f2fe]/10 text-[#00f2fe] border border-[#00f2fe]/30 shadow-neon-cyan w-fit mx-auto lg:mx-0">
                <span className="w-2 h-2 rounded-full bg-[#00f2fe] shadow-[0_0_8px_#00f2fe] animate-pulse" />
                <span className="text-xs font-mono font-bold tracking-wider uppercase">
                  Asistente virtual con IA para Instagram
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-white tracking-tight leading-[1.05]">
                El Asistente Virtual con IA de Instagram que{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4ff00] via-[#00f2fe] to-[#ff7a00]">
                  agenda clientes
                </span>{" "}
                en piloto automático.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Convierte comentarios en Reels y mensajes directos en videollamadas cualificadas
                para tu agencia o negocio <strong className="text-white">24/7</strong>, con
                lenguaje natural y sin que tengas que redactar prompts complejos.
                <strong className="text-white"> Sin humanos que se cansan, se desaniman y desaparecen.</strong>
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1">
                <Link
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#d4ff00] text-black font-bold text-base hover:shadow-neon-lime transition-shadow"
                >
                  Acceder a la plataforma
                  <ChevronRight className="size-4.5" />
                </Link>
                <a
                  href="#como-funciona"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-white/15 text-slate-200 font-semibold text-base hover:bg-white/[0.04] hover:border-white/25 transition-colors"
                >
                  Ver cómo funciona
                </a>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <InstagramIntegrationBadge />
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                  <Shield className="size-3.5 text-[#d4ff00]" />
                  Conexión mediante la API de Instagram
                </span>
              </div>
            </div>

            {/* Hero visual: comment -> DM -> agenda mock */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="shadow-phone-electric rounded-3xl border border-white/[0.08] bg-[#1a1d24] p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3 pb-4 border-b border-white/[0.06]">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#d4ff00] to-[#00f2fe] flex items-center justify-center">
                    <InstagramIcon className="size-5 text-black" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">Reel · Tu negocio</span>
                    <span className="text-xs text-slate-500">hace 2 min</span>
                  </div>
                </div>

                {/* Comment */}
                <div className="rounded-2xl rounded-tr-sm bg-[#20242e] border border-white/[0.06] p-4">
                  <p className="text-xs text-[#00f2fe] font-bold mb-1">
                    lead_interesado_01 comentó:
                  </p>
                  <p className="text-sm text-slate-200">“quiero info del programa”</p>
                </div>

                {/* IA reply */}
                <div className="rounded-2xl rounded-tl-sm bg-[#d4ff00]/10 border border-[#d4ff00]/25 p-4 flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#d4ff00]">
                    <Bot className="size-3" /> Asistente virtual con IA respondió
                  </span>
                  <p className="text-sm text-slate-200">
                    “¡Buenas! Te escribí por DM con todo” <span className="text-slate-500">· público</span>
                  </p>
                </div>

                {/* DM */}
                <div className="rounded-2xl rounded-tr-sm bg-[#20242e] border border-white/[0.06] p-4 flex flex-col gap-2">
                  <p className="text-sm text-slate-200">
                    “Holaa! Vi que te interesa el programa. ¿Haces llamadas o trabajas con
                    agencias online?”
                  </p>
                </div>

                {/* Agenda */}
                <div className="rounded-2xl border border-[#ff7a00]/30 bg-[#ff7a00]/10 p-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-[#ff7a00]/20 flex items-center justify-center shrink-0">
                    <Calendar className="size-4.5 text-[#ff7a00]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white">
                      Lead cualificado
                    </span>
                    <span className="text-xs text-slate-400">
                      Link de agenda enviado · videollamada mañana 10:00
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Capabilities strip ===== */}
        <section className="border-y border-white/[0.06] bg-[#1a1d24]/50">
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: Zap, value: "24/7", label: "Sin límite de conversaciones" },
              { icon: Shield, value: "API Instagram", label: "Conexión segura y cifrada" },
              { icon: Bot, value: "IA", label: "Lenguaje natural, sin prompts" },
              { icon: Calendar, value: "0 tiempo", label: "Configuras en menos de un día" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-1.5">
                <item.icon className="size-5 text-[#00f2fe]" />
                <span className="font-heading font-extrabold text-xl text-white">
                  {item.value}
                </span>
                <span className="text-xs text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ===== Problem ===== */}
        <section className="max-w-6xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-14 items-center">
          <div className="flex flex-col gap-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight leading-tight">
              Nadie sabe más de tu negocio que tú.
              <span className="block text-slate-400 text-2xl sm:text-3xl mt-2">
                Pero llegá el momento de crecer y…
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Más leads diarios, más demanda, y tú como único cuello de botella. Contratar
              vendedores humanos significa contratar y capacitar semanas, corregir, volver a
              explicar… y cuando por fin dominan tu proceso, se van.
            </p>
            <ul className="flex flex-col gap-3 pt-2">
              {[
                "Responder cada DM personalmente te come el día",
                "Los leads frios que no respondieron a la primera quedan muertos",
                "Reclutar y gestionar vendedores toma más tiempo que el valor que aportan",
              ].map((pain) => (
                <li key={pain} className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#ff7a00] shrink-0" />
                  {pain}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-xs font-mono font-bold tracking-widest uppercase text-[#d4ff00]">
              Con Settingfly
            </span>
            {[
              {
                title: "Sin contratar ni capacitar",
                desc: "El asistente virtual aprende tu proceso con tus instrucciones y lo ejecuta tal cual, cada vez, para cada lead.",
              },
              {
                title: "Sin horarios ni vacaciones",
                desc: "Responde a las 3 AM un domingo en tu dialecto regional, con tu tono y tu criterio de cualificación.",
              },
              {
                title: "Cero leads perdidos",
                desc: "Follow-ups automáticos hasta que el lead vuelva a responder, y si algún día quieres hablar tú, pausas la IA con un clic.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl bg-[#1a1d24] border border-white/[0.06] p-5 hover:border-[#d4ff00]/30 transition-colors"
              >
                <p className="font-bold text-white mb-1">{card.title}</p>
                <p className="text-sm text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== Cómo funciona ===== */}
        <section id="como-funciona" className="max-w-7xl mx-auto px-6 py-24">
          <SectionHeading
            eyebrow="Cómo funciona"
            title={
              <>
                Configura una vez.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4ff00] to-[#00f2fe]">
                  Agenda para siempre.
                </span>
              </>
            }
            description="De conectar tu cuenta a tener la IA agendando llamadas, en tres pasos."
          />

          <div className="mt-14 grid md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="relative rounded-3xl bg-[#1a1d24] border border-white/[0.06] p-7 flex flex-col gap-4 hover:border-[#00f2fe]/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-2xl bg-[#00f2fe]/10 border border-[#00f2fe]/25 flex items-center justify-center">
                    <step.icon className="size-6 text-[#00f2fe]" />
                  </div>
                  <span className="font-heading font-extrabold text-4xl text-white/[0.08]">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-lg font-heading font-bold">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl bg-[#1a1d24] border border-white/[0.06] p-6 flex flex-col gap-3 hover:border-white/20 transition-colors"
              >
                <feature.icon className="size-5 text-[#d4ff00]" />
                <h3 className="font-bold text-white">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== WhatsApp a medida ===== */}
        <section id="whatsapp" className="max-w-7xl mx-auto px-6 py-20 scroll-mt-20">
          <div className="relative overflow-hidden rounded-3xl border border-[#25D366]/25 bg-gradient-to-br from-[#1a1d24] to-[#14161b] p-8 sm:p-10 lg:p-12 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-32 -right-20 w-[420px] h-[420px] rounded-full opacity-10"
              style={{
                background:
                  "radial-gradient(closest-side, #25D366, transparent 70%)",
              }}
            />

            <div className="relative flex flex-col gap-5">
              <span className="inline-flex items-center gap-2 w-fit px-3 py-1 rounded-full bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/30 text-[11px] font-mono font-bold tracking-wider uppercase">
                <WhatsAppIcon className="size-3.5" />
                Servicio extra · A medida
              </span>

              <h2 className="text-3xl sm:text-4xl font-heading font-extrabold tracking-tight leading-tight text-white">
                ¿Vendés por WhatsApp?{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#25D366] to-[#d4ff00]">
                  También te armamos el asistente.
                </span>
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                En LatAm el negocio pasa por WhatsApp. Si querés automatizar ventas y
                atención sin atarte a una plantilla genérica, te armamos un asistente{" "}
                <strong className="text-white">a medida</strong>, adaptado a tu negocio y
                a tu forma de vender.
              </p>

              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-slate-300">
                {[
                  "Respuestas 24/7 con tu tono y precios",
                  "Califica clientes y agenda/cierra ventas",
                  "Catálogo, pedidos y seguimiento automático",
                  "Deriva a una persona cuando hace falta",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="size-4 text-[#25D366] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={requestWhatsAppAssistant}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] text-black font-bold text-sm sm:text-base hover:brightness-110 transition-all cursor-pointer"
                >
                  <WhatsAppIcon className="size-5" />
                  Quiero mi asistente de WhatsApp
                </button>
                <span className="text-xs text-slate-500 text-center sm:text-left">
                  Presupuesto según alcance · Te respondemos a la brevedad
                </span>
              </div>
            </div>

            {/* Mock de conversación */}
            <div className="relative mx-auto w-full max-w-sm rounded-3xl border border-white/[0.08] bg-[#14161b]/80 p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.06]">
                <div className="h-9 w-9 rounded-full bg-[#25D366]/20 border border-[#25D366]/30 flex items-center justify-center">
                  <WhatsAppIcon className="size-4.5 text-[#25D366]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">Tu negocio</span>
                  <span className="text-[11px] text-[#25D366]">Asistente IA en línea</span>
                </div>
              </div>

              <div className="self-start max-w-[85%] rounded-2xl rounded-tl-sm bg-[#20242e] border border-white/[0.06] px-3.5 py-2.5 text-sm text-slate-200">
                Hola! ¿Cuánto sale el envío a Córdoba?
              </div>
              <div className="self-end max-w-[90%] rounded-2xl rounded-tr-sm bg-[#25D366]/15 border border-[#25D366]/25 px-3.5 py-2.5 text-sm text-slate-100">
                ¡Hola! A Córdoba el envío es gratis desde $30.000. ¿Querés que te arme el pedido?
              </div>
              <div className="self-start max-w-[85%] rounded-2xl rounded-tl-sm bg-[#20242e] border border-white/[0.06] px-3.5 py-2.5 text-sm text-slate-200">
                Sí, dale 🙌
              </div>
              <div className="mt-1 rounded-2xl border border-[#d4ff00]/25 bg-[#d4ff00]/10 px-3.5 py-2.5 flex items-center gap-2.5">
                <Bot className="size-4 text-[#d4ff00] shrink-0" />
                <span className="text-xs text-slate-300">
                  Pedido armado y enviado al panel de ventas
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Precios ===== */}
        <section id="precios" className="relative overflow-hidden scroll-mt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-10"
            style={{
              background:
                "radial-gradient(closest-side, #d4ff00, transparent 70%)",
            }}
          />
          <div className="relative max-w-7xl mx-auto px-6 py-24">
            <SectionHeading
              eyebrow="Precios"
              title={
                <>
                  Elegí tu plan y{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4ff00] to-[#00f2fe]">
                    activá tu asistente virtual con IA.
                  </span>
                </>
              }
              description="Probá Settingfly gratis durante 7 días con 100 respuestas IA, o elegí el plan que acompañe el volumen de tu negocio. Una vez que elegís tu plan y creás tu cuenta, completás la configuración de tu asistente virtual."
            />

            <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {PLAN_ORDER.map((key) => {
                const plan = PLAN_LIMITS[key];
                const isHighlight = Boolean(plan.highlight);
                const isFree = plan.priceUsd === 0;
                const features = PLAN_FEATURES[key];

                return (
                  <div
                    key={plan.key}
                    className={`relative rounded-3xl p-6 flex flex-col gap-5 border transition-colors ${
                      isHighlight
                        ? "bg-gradient-to-b from-[#d4ff00]/[0.08] to-[#1a1d24] border-[#d4ff00]/50 shadow-neon-lime/20"
                        : "bg-[#1a1d24] border-white/[0.08] hover:border-[#00f2fe]/30"
                    }`}
                  >
                    {isHighlight && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#d4ff00] text-[#14161b] text-[10px] font-mono font-extrabold uppercase tracking-wider shadow-neon-lime">
                        Más elegido
                      </span>
                    )}

                    <div className="flex flex-col gap-1">
                      <h3 className="text-xl font-heading font-extrabold text-white">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-slate-400">{plan.tagline}</p>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-heading font-extrabold text-white">
                          {formatArs(plan.priceArs)}
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          {plan.trialDays ? `ARS · ${plan.trialDays} días gratis` : "ARS / mes"}
                        </span>
                      </div>
                      {!isFree && (
                        <span className="text-[11px] text-slate-500 font-mono">
                          Referencia: USD {plan.priceUsd}/mes
                        </span>
                      )}
                    </div>

                    <div className="rounded-2xl bg-[#14161b]/70 border border-white/[0.06] px-3.5 py-2.5 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        Respuestas IA
                      </span>
                      <span className="text-sm font-mono font-bold text-[#00f2fe]">
                        {(plan.maxAiRepliesPerMonth ?? 0).toLocaleString("es-AR")}{" "}
                        {plan.trialDays ? "incluidas" : "/ mes"}
                      </span>
                    </div>

                    <ul className="flex flex-col gap-2.5 text-xs text-slate-300 flex-1">
                      {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="size-4 text-[#d4ff00] shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={`/login?mode=register&plan=${plan.key}`}
                      className={`inline-flex items-center justify-center gap-1.5 w-full py-3 rounded-2xl font-bold text-sm transition-all ${
                        isHighlight
                          ? "bg-[#d4ff00] text-[#14161b] hover:shadow-neon-lime"
                          : isFree
                          ? "bg-white/[0.08] text-white border border-white/[0.12] hover:bg-white/[0.14]"
                          : "bg-[#00f2fe]/15 text-[#00f2fe] border border-[#00f2fe]/35 hover:bg-[#00f2fe]/25"
                      }`}
                    >
                      {isFree ? "Probar 7 días gratis" : `Elegir ${plan.name}`}
                      <ChevronRight className="size-4" />
                    </Link>
                  </div>
                );
              })}
            </div>

            <p className="mt-6 text-center text-xs text-slate-500">
              En los planes pagos primero completás tu registro y el pago seguro con MercadoPago (suscripción mensual automática en pesos); luego configurás tu asistente virtual con tu cuota habilitada.
            </p>

            {/* Formulario opcional para consultas o mayor volumen */}
            <div id="contacto" className="mt-20 max-w-xl mx-auto scroll-mt-20">
              <h3 className="text-xl font-heading font-bold text-center text-white mb-2">
                ¿Necesitás más volumen o tenés dudas?
              </h3>
              <p className="text-xs text-slate-400 text-center mb-6">
                Escribinos y te ayudamos a elegir el plan ideal para tu cuenta o agencia,
                o cotizamos tu asistente de WhatsApp a medida.
              </p>
              <ContactForm
                message={contactMessage}
                onMessageChange={setContactMessage}
              />
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section id="faq" className="max-w-3xl mx-auto px-6 py-24 w-full">
          <SectionHeading eyebrow="FAQ" title="Preguntas frecuentes." />
          <div className="mt-12 flex flex-col gap-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl bg-[#1a1d24] border border-white/[0.06] px-6 py-4 hover:border-white/20 transition-colors"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-bold text-sm sm:text-base text-white [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="text-[#00f2fe] text-xl group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="pt-4 text-sm text-slate-400 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ===== Final CTA ===== */}
        <section className="max-w-7xl mx-auto px-6 pb-24 w-full">
          <div className="relative overflow-hidden rounded-3xl border border-[#d4ff00]/25 bg-gradient-to-br from-[#1a1d24] to-[#14161b] px-8 py-14 text-center flex flex-col items-center gap-6">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-15"
              style={{
                background:
                  "radial-gradient(closest-side, #d4ff00, transparent 70%)",
              }}
            />
            <span className="relative text-xs font-mono font-bold tracking-widest uppercase text-[#d4ff00]">
              Empezar ahora
            </span>
            <h2 className="relative text-3xl sm:text-4xl font-heading font-extrabold tracking-tight max-w-2xl">
              Tu próximo lead ya está comentando en tu Reel.{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4ff00] to-[#00f2fe]">
                ¿Quién le responde?
              </span>
            </h2>
            <p className="relative text-sm sm:text-base text-slate-400 max-w-xl">
              Configurar Settingfly toma menos de un día. Conecta tu Instagram y
              deja que tu asistente virtual trabaje 24/7 por ti.
            </p>
            <Link
              href="/login"
              className="relative inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#d4ff00] text-black font-bold text-base hover:shadow-neon-lime transition-shadow"
            >
              Acceder a la plataforma
              <ChevronRight className="size-4.5" />
            </Link>
          </div>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="border-t border-white/[0.06] bg-[#1a1d24]/50">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-2 items-center md:items-start text-center md:text-left">
            <Logo />
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Plataforma SaaS de Asistentes Autónomos de Ventas y cualificación automática para Instagram Business.
            </p>
            {/* Machine-readable contact details */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400 mt-2 font-mono">
              <a
                href="mailto:contacto@settingfly.com"
                className="hover:text-[#d4ff00] transition-colors inline-flex items-center gap-1.5"
              >
                <span>✉</span> contacto@settingfly.com
              </a>
              <span className="text-white/20">•</span>
              <a
                href="tel:+5491123456789"
                className="hover:text-[#d4ff00] transition-colors inline-flex items-center gap-1.5"
              >
                <span>📞</span> +54 9 2657 284903
              </a>
              <span className="text-white/20">•</span>
              <span>San Luis, Argentina</span>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end gap-3">
            <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <a href="#contacto" className="hover:text-white transition-colors">
                Contacto
              </a>
              <Link href="/login" className="hover:text-white transition-colors">
                Acceso
              </Link>
            </nav>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <Link href="/terms" className="hover:text-slate-300 transition-colors">
                Términos del Servicio
              </Link>
              <span>•</span>
              <Link href="/privacy" className="hover:text-slate-300 transition-colors">
                Política de Privacidad
              </Link>
              <span>•</span>
              <a href="/llms.txt" target="_blank" className="hover:text-slate-300 transition-colors">
                llms.txt (AI)
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-6 py-5 text-center text-[11px] text-slate-500 font-mono">
            © 2026 Settingfly.com • Desarrollado por{" "}
            <a
              href="https://guruweb.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-[#00f2fe] transition-colors"
            >
              guruweb.com.ar
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
