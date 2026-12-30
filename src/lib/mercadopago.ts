// web/src/lib/mercadopago.ts
// Integración con MercadoPago: suscripciones mensuales (preapproval) en ARS.
import { PLAN_LIMITS, type PlanKey } from "@/lib/plans";

const MP_API_BASE = "https://api.mercadopago.com";

export interface MercadoPagoPreapproval {
  id: string;
  status: string;
  external_reference?: string | null;
  payer_id?: number | string | null;
  payer_email?: string | null;
  init_point?: string;
  sandbox_init_point?: string;
  next_payment_date?: string | null;
  reason?: string | null;
  auto_recurring?: {
    frequency?: number;
    frequency_type?: string;
    transaction_amount?: number;
    currency_id?: string;
    end_date?: string | null;
  } | null;
}

export interface MercadoPagoAuthorizedPayment {
  id: number | string;
  preapproval_id?: string;
  status?: string;
  payer_id?: number | string;
  transaction_amount?: number;
  currency_id?: string;
  debit_date?: string | null;
  next_payment_date?: string | null;
  payment?: {
    id?: number | string;
    status?: string;
  } | null;
}

export function getMercadoPagoAccessToken(): string | null {
  return process.env.MERCADOPAGO_ACCESS_TOKEN?.trim() || null;
}

export function isMercadoPagoConfigured(): boolean {
  return Boolean(
    getMercadoPagoAccessToken() && process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim()
  );
}

function authHeaders(): Record<string, string> {
  const token = getMercadoPagoAccessToken();
  if (!token) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN no está configurado.");
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export function parseMercadoPagoExternalReference(
  ref: string | null | undefined
): { userId: number; planKey: PlanKey } | null {
  if (!ref) return null;
  const [rawUserId, rawPlan] = ref.split(":");
  const userId = Number(rawUserId);
  if (!Number.isInteger(userId) || userId <= 0) return null;
  if (!rawPlan || !(rawPlan in PLAN_LIMITS)) return null;
  return { userId, planKey: rawPlan as PlanKey };
}

export interface CreatePreapprovalInput {
  planKey: Exclude<PlanKey, "free">;
  user: { id: number; email: string; name?: string | null };
  origin: string;
}

export interface CreatePreapprovalResult {
  id: string;
  initPoint: string;
  status: string;
}

/** Crea una suscripción mensual (preapproval) en MercadoPago y devuelve el link de pago. */
export async function createMercadoPagoPreapproval(
  input: CreatePreapprovalInput
): Promise<CreatePreapprovalResult> {
  const plan = PLAN_LIMITS[input.planKey];
  const amountArs = plan.priceArs;

  if (!amountArs || amountArs <= 0) {
    throw new Error(`El plan ${input.planKey} no tiene precio en ARS configurado.`);
  }

  const origin = input.origin.replace(/\/$/, "");
  const payload = {
    reason: `Settingfly ${plan.name} - Suscripción mensual`,
    external_reference: `${input.user.id}:${input.planKey}`,
    payer_email: input.user.email,
    back_url: `${origin}/dashboard?checkout=success`,
    status: "pending",
    auto_recurring: {
      frequency: 1,
      frequency_type: "months",
      transaction_amount: amountArs,
      currency_id: "ARS",
    },
  };

  const res = await fetch(`${MP_API_BASE}/preapproval`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Error creando preapproval en MercadoPago:", res.status, detail);
    throw new Error(`MercadoPago respondió ${res.status}`);
  }

  const json = (await res.json()) as MercadoPagoPreapproval;
  const initPoint = json.init_point || json.sandbox_init_point;

  if (!json.id || !initPoint) {
    console.error("Respuesta inesperada de MercadoPago:", JSON.stringify(json));
    throw new Error("Respuesta inesperada de MercadoPago.");
  }

  return { id: String(json.id), initPoint, status: json.status };
}

export async function fetchMercadoPagoPreapproval(
  preapprovalId: string
): Promise<MercadoPagoPreapproval> {
  const res = await fetch(
    `${MP_API_BASE}/preapproval/${encodeURIComponent(preapprovalId)}`,
    { method: "GET", headers: authHeaders(), cache: "no-store" }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(
      "Error consultando preapproval en MercadoPago:",
      preapprovalId,
      res.status,
      detail
    );
    throw new Error(`MercadoPago respondió ${res.status}`);
  }

  return (await res.json()) as MercadoPagoPreapproval;
}

export async function fetchMercadoPagoAuthorizedPayment(
  authorizedPaymentId: string
): Promise<MercadoPagoAuthorizedPayment> {
  const res = await fetch(
    `${MP_API_BASE}/authorized_payments/${encodeURIComponent(authorizedPaymentId)}`,
    { method: "GET", headers: authHeaders(), cache: "no-store" }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(
      "Error consultando authorized_payment en MercadoPago:",
      authorizedPaymentId,
      res.status,
      detail
    );
    throw new Error(`MercadoPago respondió ${res.status}`);
  }

  return (await res.json()) as MercadoPagoAuthorizedPayment;
}
