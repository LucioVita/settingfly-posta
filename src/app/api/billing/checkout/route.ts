// web/src/app/api/billing/checkout/route.ts
// Crea una suscripción mensual (preapproval) en MercadoPago para el plan elegido
// y devuelve la URL de pago (init_point). El plan solo se activa cuando el
// webhook de MercadoPago confirma la autorización/cobro.
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_LIMITS, PAID_PLANS, PlanKey } from "@/lib/plans";
import {
  createMercadoPagoPreapproval,
  isMercadoPagoConfigured,
} from "@/lib/mercadopago";
import { prisma } from "@/lib/db";

function getAppOrigin(req: NextRequest): string {
  const configured = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    process.env.APP_URL
  )?.trim();
  if (configured) return configured.replace(/\/$/, "");

  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const forwardedHost = (
    req.headers.get("x-forwarded-host") || req.headers.get("host")
  )?.split(",")[0].trim();
  const protocol = (forwardedProto || req.nextUrl.protocol).replace(/:$/, "");
  const host = forwardedHost || req.nextUrl.host;

  // MercadoPago rechaza back_url con http://localhost; en ese caso usamos el dominio público.
  const isLoopback = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host);
  if (isLoopback) return "https://settingfly.com";
  return `${protocol}://${host}`;
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    if (!isMercadoPagoConfigured()) {
      return NextResponse.json(
        { error: "La pasarela de pagos aún no está configurada." },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    const plan = body?.plan as PlanKey | undefined;

    if (!plan || !PAID_PLANS.includes(plan) || !(plan in PLAN_LIMITS)) {
      return NextResponse.json({ error: "Plan inválido." }, { status: 400 });
    }

    const planConfig = PLAN_LIMITS[plan];
    if (!planConfig.priceArs || planConfig.priceArs <= 0) {
      return NextResponse.json(
        { error: `El plan ${planConfig.name} no tiene precio en ARS configurado.` },
        { status: 503 }
      );
    }

    const preapproval = await createMercadoPagoPreapproval({
      planKey: plan as Exclude<PlanKey, "free">,
      user: { id: user.id, email: user.email, name: user.name },
      origin: getAppOrigin(req),
    });

    // Guardamos el ID para referencia/depuración. El plan sigue en "free"
    // hasta que el webhook confirme la suscripción autorizada.
    await prisma.user.update({
      where: { id: user.id },
      data: { mercadopagoPreapprovalId: preapproval.id },
    });

    return NextResponse.json({
      success: true,
      url: preapproval.initPoint,
      provider: "mercadopago",
      plan,
      amountArs: planConfig.priceArs,
    });
  } catch (error) {
    console.error("Error en /api/billing/checkout:", error);
    return NextResponse.json(
      { error: "No se pudo iniciar el pago. Intentá de nuevo en unos minutos." },
      { status: 502 }
    );
  }
}

export async function GET() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const now = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      plan: true,
      subscriptionStatus: true,
      subscriptionEndsAt: true,
    },
  });

  return NextResponse.json({
    success: true,
    billingEnabled: isMercadoPagoConfigured(),
    provider: "mercadopago",
    plan: now?.plan ?? "free",
    subscriptionStatus: now?.subscriptionStatus ?? "none",
    subscriptionEndsAt: now?.subscriptionEndsAt ?? null,
  });
}
