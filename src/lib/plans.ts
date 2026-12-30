// web/src/lib/plans.ts
// Configuración de planes del SaaS + límites por plan.
// Los IDs de variant de Lemon Squeezy vienen de variables de entorno.

export type PlanKey = "free" | "starter" | "pro" | "agencia";

export interface PlanConfig {
  key: PlanKey;
  name: string;
  priceUsd: number;
  tagline: string;
  /** null = ilimitado */
  maxIgAccounts: number | null;
  maxActiveLeads: number | null;
  /** Respuestas de IA incluidas por mes calendario (UTC). null = ilimitado. */
  maxAiRepliesPerMonth: number | null;
  /** Días de prueba gratuita (solo aplica a "free"). */
  trialDays?: number;
  highlight?: boolean;
}

export const PLAN_LIMITS: Record<PlanKey, PlanConfig> = {
  free: {
    key: "free",
    name: "Free",
    priceUsd: 0,
    tagline: "7 días de prueba gratis",
    maxIgAccounts: 1,
    maxActiveLeads: 50,
    maxAiRepliesPerMonth: 100,
    trialDays: 7,
  },
  starter: {
    key: "starter",
    name: "Starter",
    priceUsd: 100,
    tagline: "Para negocios que arrancan",
    maxIgAccounts: 1,
    maxActiveLeads: 200,
    maxAiRepliesPerMonth: 1000,
  },
  pro: {
    key: "pro",
    name: "Pro",
    priceUsd: 300,
    tagline: "Para negocios en crecimiento",
    maxIgAccounts: 3,
    maxActiveLeads: null,
    maxAiRepliesPerMonth: 3000,
    highlight: true,
  },
  agencia: {
    key: "agencia",
    name: "Agencia",
    priceUsd: 500,
    tagline: "Para agencias y equipos",
    maxIgAccounts: null,
    maxActiveLeads: null,
    maxAiRepliesPerMonth: 10000,
  },
};

/** Devuelve la configuración del plan o cae a "free" si el valor no es válido. */
export function getPlanConfig(plan: string | null | undefined): PlanConfig {
  if (plan && isPlanKey(plan)) {
    return PLAN_LIMITS[plan];
  }
  return PLAN_LIMITS.free;
}

/**variantes pagas (para el selector de upgrade) */
export const PAID_PLANS: PlanKey[] = ["starter", "pro", "agencia"];

export function isPlanKey(value: string): value is PlanKey {
  return value in PLAN_LIMITS;
}

/** ID de variante de Lemon Squeezy configurado por .env (se setea en el dashboard de LS) */
export function getVariantId(plan: PlanKey): string | null {
  const map: Record<Exclude<PlanKey, "free">, string | undefined> = {
    starter: process.env.LEMONSQUEZY_VARIANT_STARTER,
    pro: process.env.LEMONSQUEZY_VARIANT_PRO,
    agencia: process.env.LEMONSQUEZY_VARIANT_AGENCIA,
  };
  if (plan === "free") return null;
  return map[plan] ?? null;
}

/** Mapa inverso: variantId de LS -> plan (para el webhook) */
export function getPlanFromVariantId(variantId: string | number): PlanKey | null {
  for (const plan of PAID_PLANS) {
    const id = getVariantId(plan);
    if (id && String(id) === String(variantId)) return plan;
  }
  return null;
}

export function planIsConfigured(plan: PlanKey): boolean {
  return Boolean(getVariantId(plan));
}

export function isLemonsqueezyConfigured(): boolean {
  return Boolean(
    process.env.LEMONSQUEZY_API_KEY && process.env.LEMONSQUEZY_STORE_ID
  );
}
