// web/src/app/api/usage/route.ts
// Devuelve el consumo de IA del mes calendario actual para el usuario autenticado.
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAiQuota } from "@/lib/ai-usage";
import { getPlanConfig } from "@/lib/plans";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const quota = await getAiQuota(user.id, user.plan);
    const planConfig = getPlanConfig(user.plan);

    return NextResponse.json({
      success: true,
      usage: {
        ...quota,
        planPriceUsd: planConfig.priceUsd,
      },
    });
  } catch (error) {
    console.error("Error en /api/usage:", error);
    return NextResponse.json(
      { error: "Error al consultar el consumo de IA." },
      { status: 500 }
    );
  }
}
