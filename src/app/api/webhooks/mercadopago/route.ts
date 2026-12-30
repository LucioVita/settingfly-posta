// web/src/app/api/webhooks/mercadopago/route.ts
// Recibe las notificaciones de MercadoPago (suscripciones / pagos recurrentes)
// y activa, renueva o cancela el plan del usuario.
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { PAID_PLANS, type PlanKey } from "@/lib/plans";
import {
  fetchMercadoPagoAuthorizedPayment,
  fetchMercadoPagoPreapproval,
  parseMercadoPagoExternalReference,
  type MercadoPagoPreapproval,
} from "@/lib/mercadopago";

function parseSignatureHeader(header: string | null): {
  ts: string | null;
  v1: string | null;
} {
  if (!header) return { ts: null, v1: null };
  let ts: string | null = null;
  let v1: string | null = null;
  for (const part of header.split(",")) {
    const [rawKey, ...rest] = part.split("=");
    const key = rawKey?.trim();
    const value = rest.join("=").trim();
    if (key === "ts") ts = value || null;
    if (key === "v1") v1 = value || null;
  }
  return { ts, v1 };
}

function verifyMercadoPagoSignature(params: {
  signatureHeader: string | null;
  requestId: string | null;
  dataId: string | null;
  secret: string;
}): boolean {
  const { ts, v1 } = parseSignatureHeader(params.signatureHeader);
  if (!ts || !v1 || !params.dataId) return false;

  const manifest = `id:${params.dataId.toLowerCase()};request-id:${params.requestId ?? ""};ts:${ts};`;
  const expected = crypto
    .createHmac("sha256", params.secret)
    .update(manifest, "utf8")
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(v1.toLowerCase(), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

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

async function resolveUser(params: {
  refUserId?: number | null;
  preapprovalId?: string | null;
  payerEmail?: string | null;
}) {
  if (params.refUserId) {
    const byId = await prisma.user.findUnique({
      where: { id: params.refUserId },
      select: { id: true, plan: true },
    });
    if (byId) return byId;
  }
  if (params.preapprovalId) {
    const bySub = await prisma.user.findFirst({
      where: { mercadopagoPreapprovalId: params.preapprovalId },
      select: { id: true, plan: true },
    });
    if (bySub) return bySub;
  }
  if (params.payerEmail) {
    const byEmail = await prisma.user.findUnique({
      where: { email: params.payerEmail.toLowerCase() },
      select: { id: true, plan: true },
    });
    if (byEmail) return byEmail;
  }
  return null;
}

async function handlePreapproval(preapprovalId: string) {
  const preapproval = await fetchMercadoPagoPreapproval(preapprovalId);
  const ref = parseMercadoPagoExternalReference(preapproval.external_reference);
  const user = await resolveUser({
    refUserId: ref?.userId ?? null,
    preapprovalId: String(preapproval.id),
    payerEmail: preapproval.payer_email ?? null,
  });

  if (!user) {
    console.warn(
      "[MercadoPago] Preapproval sin usuario reconocible:",
      preapproval.id,
      preapproval.external_reference
    );
    return { handled: false, reason: "usuario no encontrado" };
  }

  const status = (preapproval.status || "").toLowerCase();
  const baseUpdate = {
    mercadopagoPreapprovalId: String(preapproval.id),
    ...(preapproval.payer_id !== undefined && preapproval.payer_id !== null
      ? { mercadopagoPayerId: String(preapproval.payer_id) }
      : {}),
  };

  const planKey = ref?.planKey && isPaidPlan(ref.planKey) ? ref.planKey : null;

  if (status === "authorized") {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        ...baseUpdate,
        ...(planKey ? { plan: planKey } : {}),
        subscriptionStatus: "active",
        subscriptionEndsAt: computePeriodEnd(preapproval.next_payment_date),
      },
    });
    return { handled: true, userId: user.id, plan: planKey, status };
  }

  if (status === "pending") {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        ...baseUpdate,
        // No pisamos un plan pago activo por una suscripción pendiente.
        ...(user.plan === "free" ? { subscriptionStatus: "pending" } : {}),
      },
    });
    return { handled: true, userId: user.id, plan: user.plan, status };
  }

  if (status === "paused") {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        ...baseUpdate,
        plan: "free",
        subscriptionStatus: "paused",
      },
    });
    return { handled: true, userId: user.id, status };
  }

  // cancelled / cualquier otro estado terminal
  await prisma.user.update({
    where: { id: user.id },
    data: {
      ...baseUpdate,
      plan: "free",
      subscriptionStatus: status === "cancelled" ? "cancelled" : status || "inactive",
      subscriptionEndsAt: new Date(),
    },
  });
  return { handled: true, userId: user.id, status };
}

async function handleAuthorizedPayment(authorizedPaymentId: string) {
  const authorizedPayment = await fetchMercadoPagoAuthorizedPayment(
    authorizedPaymentId
  );
  const preapprovalId = authorizedPayment.preapproval_id
    ? String(authorizedPayment.preapproval_id)
    : null;

  if (!preapprovalId) {
    return { handled: false, reason: "authorized_payment sin preapproval_id" };
  }

  let preapproval: MercadoPagoPreapproval | null = null;
  try {
    preapproval = await fetchMercadoPagoPreapproval(preapprovalId);
  } catch (error) {
    console.warn(
      "[MercadoPago] No se pudo consultar el preapproval del pago:",
      preapprovalId,
      error
    );
  }

  const ref = parseMercadoPagoExternalReference(preapproval?.external_reference);
  const user = await resolveUser({
    refUserId: ref?.userId ?? null,
    preapprovalId,
    payerEmail: preapproval?.payer_email ?? null,
  });

  if (!user) {
    console.warn(
      "[MercadoPago] authorized_payment sin usuario reconocible:",
      authorizedPaymentId,
      preapprovalId
    );
    return { handled: false, reason: "usuario no encontrado" };
  }

  const status = (
    authorizedPayment.status ||
    authorizedPayment.payment?.status ||
    ""
  ).toLowerCase();
  const isApproved =
    ["processed", "approved", "authorized"].includes(status) ||
    authorizedPayment.payment?.status?.toLowerCase() === "approved";

  if (!isApproved) {
    console.warn(
      "[MercadoPago] authorized_payment no aprobado:",
      authorizedPaymentId,
      status
    );
    return { handled: true, userId: user.id, approved: false, status };
  }

  const planKey = ref?.planKey && isPaidPlan(ref.planKey) ? ref.planKey : null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      mercadopagoPreapprovalId: preapprovalId,
      ...(preapproval?.payer_id !== undefined && preapproval?.payer_id !== null
        ? { mercadopagoPayerId: String(preapproval.payer_id) }
        : {}),
      ...(planKey ? { plan: planKey } : {}),
      subscriptionStatus: "active",
      subscriptionEndsAt: computePeriodEnd(
        preapproval?.next_payment_date ?? authorizedPayment.next_payment_date
      ),
    },
  });

  return { handled: true, userId: user.id, plan: planKey, approved: true, status };
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
    if (!secret) {
      console.error("MERCADOPAGO_WEBHOOK_SECRET no está configurado.");
      return NextResponse.json(
        { error: "Webhook sin configurar" },
        { status: 503 }
      );
    }

    const url = new URL(req.url);
    const rawBody = await req.text();
    let body: {
      type?: string;
      topic?: string;
      action?: string;
      data?: { id?: string | number };
    } = {};
    try {
      body = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      // Algunos avisos de MP llegan sin body JSON (solo query params).
    }

    const type = (
      url.searchParams.get("type") ||
      body.type ||
      url.searchParams.get("topic") ||
      body.topic ||
      ""
    ).toLowerCase();

    const rawDataId =
      url.searchParams.get("data.id") ||
      (body.data?.id !== undefined ? String(body.data.id) : null) ||
      url.searchParams.get("id");

    if (!rawDataId) {
      return NextResponse.json({ received: true, ignored: "sin data.id" });
    }

    const signatureOk = verifyMercadoPagoSignature({
      signatureHeader: req.headers.get("x-signature"),
      requestId: req.headers.get("x-request-id"),
      dataId: rawDataId,
      secret,
    });

    if (!signatureOk) {
      console.error("[MercadoPago] Firma de webhook inválida.");
      return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
    }

    if (type === "preapproval") {
      const result = await handlePreapproval(rawDataId);
      return NextResponse.json({ received: true, type, ...result });
    }

    if (type === "authorized_payment") {
      const result = await handleAuthorizedPayment(rawDataId);
      return NextResponse.json({ received: true, type, ...result });
    }

    return NextResponse.json({ received: true, ignored: type || "sin tipo" });
  } catch (error) {
    console.error("Error en webhook de MercadoPago:", error);
    return NextResponse.json(
      { received: false, error: "Error procesando webhook" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, provider: "mercadopago" });
}
