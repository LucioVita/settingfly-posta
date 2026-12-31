import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const HOMEPAGE_MARKDOWN = `# Settingfly | Asistente Autónomo de Ventas para Instagram

> Convierte comentarios y mensajes directos de Instagram en videollamadas agendadas 24/7 con IA cualificada en tiempo real.

## ¿Qué es Settingfly?
Settingfly es una plataforma SaaS diseñada para creadores, agencias y negocios de servicios que reciben consultas en Instagram. Automatiza la prospección, cualificación y el agendamiento sin perder el tono humano y respetando 100% las normativas oficiales de Meta.

## Características Principales
1. **Detección Automática en Comentarios:** Responde comentarios en publicaciones y Reels con variantes dinámicas y envía el primer DM privado de cualificación.
2. **Cualificación con DeepSeek:** Dialoga naturalmente con el prospecto, hace preguntas filtro y envía el link de agendamiento solo a leads calificados.
3. **Bandeja CRM & Human Takeover:** Visualiza todas las conversaciones en tiempo real. Si un humano responde desde Instagram o hace click en "Tomar Control", la IA se pausa automáticamente.
4. **Cumplimiento Estricto de Meta:** Ventana de mensajería de 24 horas, tokens extendidos de larga duración y suscripciones por Webhook verificadas con HMAC-SHA256.

## Precios y Planes
- **Plan Starter:** $0 USD / mes (Prueba de inicio con conexión a 1 cuenta de Instagram).
- **Plan Pro:** Automatización ilimitada de comentarios y DMs, prompts personalizados y soporte prioritario.

## Contacto & Enlaces Legales
- **Sitio Web Oficial:** https://settingfly.com
- **Iniciar Sesión:** https://settingfly.com/login
- **Email:** contacto@settingfly.com
- **Teléfono:** +54-9-2657-284903
- **Términos del Servicio:** https://settingfly.com/terms
- **Política de Privacidad:** https://settingfly.com/privacy
`;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Si un agente de IA solicita text/markdown en la raíz o en /llms.txt
  const acceptHeader = request.headers.get("accept") || "";
  const wantsMarkdown =
    acceptHeader.includes("text/markdown") ||
    acceptHeader.includes("text/x-markdown");

  if (pathname === "/" && wantsMarkdown) {
    return new NextResponse(HOMEPAGE_MARKDOWN, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  }

  // Protección de rutas privadas: redirige a /login si no hay cookie de sesión
  const protectedPaths = ["/dashboard", "/crm"];
  const isProtected = protectedPaths.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (isProtected) {
    const token = request.cookies.get("autosetter_token")?.value;
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/crm/:path*"],
};
