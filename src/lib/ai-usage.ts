// web/src/lib/ai-usage.ts
// Medición de consumo de IA (DeepSeek): tokens, costo real estimado y cupo mensual por plan.
//
// Precios oficiales DeepSeek (USD por 1M tokens), actualizados al 2026-12-30:
//   https://api-docs.deepseek.com/quick_start/pricing/
// Peak: 01:00-04:00 y 06:00-10:00 UTC, lunes a viernes (en Argentina UTC-3: 22:00-01:00 y 03:00-07:00).
// Todo el resto del tiempo (incluidos fines de semana) es off-peak, a mitad de precio.

import { prisma } from "@/lib/db";
import { getPlanConfig } from "@/lib/plans";

export type AiSource = "dm" | "simulate" | "comment";

/** Campos de `usage` que devuelve la API de DeepSeek. */
export interface DeepSeekUsagePayload {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  prompt_cache_hit_tokens?: number;
  prompt_cache_miss_tokens?: number;
}

export interface NormalizedAiUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cacheHitTokens: number;
  cacheMissTokens: number;
}

type PricingTier = "flash" | "pro";

interface TierPricing {
  /** USD por 1M tokens: [off-peak, peak] */
  hit: [number, number];
  miss: [number, number];
  output: [number, number];
}

const AI_PRICING: Record<PricingTier, TierPricing> = {
  flash: {
    hit: [0.003, 0.006],
    miss: [0.15, 0.3],
    output: [0.6, 1.2],
  },
  pro: {
    hit: [0.022, 0.044],
    miss: [0.66, 1.32],
    output: [1.98, 3.96],
  },
};

function toNonNegativeInt(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n);
}

/** Normaliza el `usage` de DeepSeek, incluyendo tokens de caché (hit/miss). */
export function normalizeAiUsage(usage: DeepSeekUsagePayload | null | undefined): NormalizedAiUsage {
  const promptTokens = toNonNegativeInt(usage?.prompt_tokens);
  const completionTokens = toNonNegativeInt(usage?.completion_tokens);
  const totalTokens = toNonNegativeInt(usage?.total_tokens) || promptTokens + completionTokens;

  const hasHit = usage?.prompt_cache_hit_tokens !== undefined && usage?.prompt_cache_hit_tokens !== null;
  const hasMiss = usage?.prompt_cache_miss_tokens !== undefined && usage?.prompt_cache_miss_tokens !== null;

  let cacheHitTokens = hasHit ? toNonNegativeInt(usage?.prompt_cache_hit_tokens) : 0;
  let cacheMissTokens = hasMiss ? toNonNegativeInt(usage?.prompt_cache_miss_tokens) : 0;

  if (hasHit && !hasMiss) {
    cacheMissTokens = Math.max(promptTokens - cacheHitTokens, 0);
  } else if (!hasHit && hasMiss) {
    cacheHitTokens = Math.max(promptTokens - cacheMissTokens, 0);
  } else if (!hasHit && !hasMiss) {
    // El modelo no informó caché: todo el prompt se cobra como cache miss.
    cacheHitTokens = 0;
    cacheMissTokens = promptTokens;
  }

  // Si por algún motivo hit + miss no coinciden con prompt_tokens, priorizamos prompt_tokens.
  if (cacheHitTokens > promptTokens) cacheHitTokens = promptTokens;
  if (cacheHitTokens + cacheMissTokens > promptTokens) {
    cacheMissTokens = Math.max(promptTokens - cacheHitTokens, 0);
  }

  return {
    promptTokens,
    completionTokens,
    totalTokens,
    cacheHitTokens,
    cacheMissTokens,
  };
}

/** True si el instante cae en horario peak de DeepSeek (UTC, lun-vie). */
export function isDeepSeekPeak(at: Date = new Date()): boolean {
  const day = at.getUTCDay(); // 0 = domingo, 6 = sábado
  if (day === 0 || day === 6) return false;
  const hour = at.getUTCHours();
  return (hour >= 1 && hour < 4) || (hour >= 6 && hour < 10);
}

/** Mapea el nombre del modelo a la tabla de precios (todo lo que no sea "pro" se cobra como flash). */
export function getAiPricingTier(model: string): PricingTier {
  return model.toLowerCase().includes("pro") ? "pro" : "flash";
}

export interface AiCostEstimate {
  costUsd: number;
  isPeak: boolean;
  pricingTier: PricingTier;
  usage: NormalizedAiUsage;
}

/** Calcula el costo real en USD de una llamada a DeepSeek. */
export function estimateAiCostUsd(
  model: string,
  usage: DeepSeekUsagePayload | null | undefined,
  at: Date = new Date()
): AiCostEstimate {
  const tier = getAiPricingTier(model);
  const pricing = AI_PRICING[tier];
  const peak = isDeepSeekPeak(at);
  const index = peak ? 1 : 0;
  const normalized = normalizeAiUsage(usage);

  const costUsd =
    (normalized.cacheHitTokens * pricing.hit[index] +
      normalized.cacheMissTokens * pricing.miss[index] +
      normalized.completionTokens * pricing.output[index]) /
    1_000_000;

  return { costUsd, isPeak: peak, pricingTier: tier, usage: normalized };
}

export interface RecordAiUsageInput {
  userId: number;
  conversationId?: number | null;
  source: AiSource;
  model: string;
  usage: DeepSeekUsagePayload;
  at?: Date;
}

/** Persiste una llamada a DeepSeek con sus tokens y costo real estimado. */
export async function recordAiUsage(input: RecordAiUsageInput) {
  const at = input.at ?? new Date();
  const estimate = estimateAiCostUsd(input.model, input.usage, at);

  await prisma.aiUsage.create({
    data: {
      userId: input.userId,
      conversationId: input.conversationId ?? null,
      source: input.source,
      model: input.model,
      promptTokens: estimate.usage.promptTokens,
      completionTokens: estimate.usage.completionTokens,
      cacheHitTokens: estimate.usage.cacheHitTokens,
      cacheMissTokens: estimate.usage.cacheMissTokens,
      totalTokens: estimate.usage.totalTokens,
      isPeak: estimate.isPeak,
      costUsd: estimate.costUsd,
      createdAt: at,
    },
  });

  return estimate;
}

/** Rango [inicio, fin) del mes calendario UTC actual. */
export function getCurrentMonthRangeUtc(now: Date = new Date()): { start: Date; end: Date } {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  return {
    start: new Date(Date.UTC(year, month, 1)),
    end: new Date(Date.UTC(year, month + 1, 1)),
  };
}

export interface MonthlyAiUsageSummary {
  replies: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cacheHitTokens: number;
  costUsd: number;
}

export async function getMonthlyAiUsage(
  userId: number,
  now: Date = new Date()
): Promise<MonthlyAiUsageSummary> {
  const { start, end } = getCurrentMonthRangeUtc(now);

  const aggregate = await prisma.aiUsage.aggregate({
    where: {
      userId,
      createdAt: { gte: start, lt: end },
    },
    _count: { id: true },
    _sum: {
      promptTokens: true,
      completionTokens: true,
      totalTokens: true,
      cacheHitTokens: true,
      costUsd: true,
    },
  });

  return {
    replies: aggregate._count.id ?? 0,
    promptTokens: aggregate._sum.promptTokens ?? 0,
    completionTokens: aggregate._sum.completionTokens ?? 0,
    totalTokens: aggregate._sum.totalTokens ?? 0,
    cacheHitTokens: aggregate._sum.cacheHitTokens ?? 0,
    costUsd: Number(aggregate._sum.costUsd ?? 0),
  };
}

export interface AiQuotaStatus {
  plan: string;
  planName: string;
  /** null = ilimitado */
  limit: number | null;
  used: number;
  remaining: number | null;
  percent: number;
  allowed: boolean;
  replies: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cacheHitTokens: number;
  costUsd: number;
  monthStart: string;
  monthEnd: string;
  /** Campos de prueba gratuita (solo plan Free con trialDays). */
  trialDaysLeft: number | null;
  trialEndsAt: string | null;
  trialExpired: boolean;
}

/** Estado del cupo mensual de respuestas IA para un usuario según su plan. */
export async function getAiQuota(
  userId: number,
  plan: string | null | undefined,
  now: Date = new Date()
): Promise<AiQuotaStatus> {
  const planConfig = getPlanConfig(plan);
  const summary = await getMonthlyAiUsage(userId, now);
  const limit = planConfig.maxAiRepliesPerMonth;
  const remaining = limit === null ? null : Math.max(limit - summary.replies, 0);
  const percent =
    limit === null ? 0 : limit === 0 ? 100 : Math.min(100, Math.round((summary.replies / limit) * 100));

  let trialDaysLeft: number | null = null;
  let trialEndsAt: string | null = null;
  let trialExpired = false;

  if (planConfig.trialDays && planConfig.trialDays > 0) {
    const userRow = await prisma.user.findUnique({
      where: { id: userId },
      select: { createdAt: true },
    });
    if (userRow?.createdAt) {
      const endMs = userRow.createdAt.getTime() + planConfig.trialDays * 24 * 60 * 60 * 1000;
      const diffMs = endMs - now.getTime();
      trialEndsAt = new Date(endMs).toISOString();
      trialExpired = diffMs <= 0;
      trialDaysLeft = trialExpired ? 0 : Math.ceil(diffMs / (24 * 60 * 60 * 1000));
    }
  }

  const allowed = !trialExpired && (limit === null || summary.replies < limit);
  const { start, end } = getCurrentMonthRangeUtc(now);

  return {
    plan: planConfig.key,
    planName: planConfig.name,
    limit,
    used: summary.replies,
    remaining,
    percent,
    allowed,
    replies: summary.replies,
    promptTokens: summary.promptTokens,
    completionTokens: summary.completionTokens,
    totalTokens: summary.totalTokens,
    cacheHitTokens: summary.cacheHitTokens,
    costUsd: summary.costUsd,
    monthStart: start.toISOString(),
    monthEnd: end.toISOString(),
    trialDaysLeft,
    trialEndsAt,
    trialExpired,
  };
}
