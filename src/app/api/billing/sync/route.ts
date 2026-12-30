// web/src/app/api/billing/sync/route.ts
// Consulta en MercadoPago la suscripción del usuario y sincroniza el plan local.
// Sirve como respaldo del webhook cuando el usuario vuelve del checkout
// (?checkout=success) o si la notificación tarda en llegar.
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PAID_PLANS, type PlanKey } from "@/lib/plans";
import {
  fetchMercadoPagoPreapproval,
  isMercadoPagoConfigured,
  parseMercadoPagoExternalReference,
} from "@/lib/mercadopago";

function addOneMonth(from: Date): Date {
  const d = new Date(from.getTime());
  d.setMonth(d.getMonth() + 1);
  return d;
}

function computePeriodEnd(nextPaymentDate: string | null | undefined): Date {
  if (nextPaymentDate) {
    const parsed = new Date(nextPaymentDate);
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now()) {
      return parsed;
    }
  }
  return addOneMonth(new Date());
}

function isPaidPlan(value: string): value is Exclude<PlanKey, "free"> {
  return (PAID_PLANS as string[]).includes(value);
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const current = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      plan: true,
      subscriptionStatus: true,
      subscriptionEndsAt: true,
      mercadopagoPreapprovalId: true,
    },
  });

  if (!current) {
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  }

  if (!isMercadoPagoConfigured() || !current.mercadopagoPreapprovalId) {
    return NextResponse.json({
      synced: false,
      plan: current.plan,
      subscriptionStatus: current.subscriptionStatus,
      subscriptionEndsAt: current.subscriptionEndsAt,
    });
  }

  try {
    const preapproval = await fetchMercadoPagoPreapproval(
      current.mercadopagoPreapprovalId
    );
    const ref = parseMercadoPagoExternalReference(preapproval.external_reference);
    const status = (preapproval.status || "").toLowerCase();

    const baseUpdate = {
      ...(preapproval.payer_id !== undefined && preapproval.payer_id !== null
        ? { mercadopagoPayerId: String(preapproval.payer_id) }
        : {}),
    };

    let nextPlan = current.plan;
    let nextStatus = current.subscriptionStatus ?? "none";
    let nextEndsAt = current.subscriptionEndsAt;

    if (status === "authorized") {
      const planKey =
        ref && ref.userId === current.id && isPaidPlan(ref.planKey)
          ? ref.planKey
          : null;
      if (planKey) nextPlan = planKey;
      nextStatus = "active";
      nextEndsAt = computePeriodEnd(preapproval.next_payment_date);
    } else if (status === "pending") {
      // No pisamos un plan pago activo por una suscripción pendiente.
      if (current.plan === "free") nextStatus = "pending";
    } else if (status === "paused") {
      nextPlan = "free";
      nextStatus = "paused";
    } else if (status === "cancelled" || status === "cancelled_by_payer") {
      nextPlan = "free";
      nextStatus = "cancelled";
      nextEndsAt = new Date();
    }

    const changed =
      nextPlan !== current.plan ||
      nextStatus !== current.subscriptionStatus ||
      (nextEndsAt?.getTime() ?? null) !== (current.subscriptionEndsAt?.getTime() ?? null);

    const updated = await prisma.user.update({
      where: { id: current.id },
      data: {
        ...baseUpdate,
        plan: nextPlan,
        subscriptionStatus: nextStatus,
        subscriptionEndsAt: nextEndsAt,
      },
      select: {
        plan: true,
        subscriptionStatus: true,
        subscriptionEndsAt: true,
      },
    });

    return NextResponse.json({
      synced: true,
      changed,
      mpStatus: status,
      plan: updated.plan,
      subscriptionStatus: updated.subscriptionStatus,
      subscriptionEndsAt: updated.subscriptionEndsAt,
    });
  } catch (error) {
    console.error("Error sincronizando suscripción de MercadoPago:", error);
    return NextResponse.json({
      synced: false,
      plan: current.plan,
      subscriptionStatus: current.subscriptionStatus,
      subscriptionEndsAt: current.subscriptionEndsAt,
    });
  }
}
