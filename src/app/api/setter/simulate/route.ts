// web/src/app/api/setter/simulate/route.ts
import { NextResponse } from "next/server";
import { generateSetterReplyDetailed, ConversationHistoryItem } from "@/lib/setter-ai";
import { getCurrentUser } from "@/lib/auth";
import { getAiQuota, recordAiUsage } from "@/lib/ai-usage";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const body = await request.json();
    const { config, messages, userMessage } = body;

    if (!userMessage || typeof userMessage !== "string" || !userMessage.trim()) {
      return NextResponse.json(
        { error: "El mensaje del usuario no puede estar vacío." },
        { status: 400 }
      );
    }

    // Verificar cupo mensual de respuestas IA del plan
    const quota = await getAiQuota(user.id, user.plan);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `Alcanzaste el límite de ${quota.limit} respuestas IA de tu plan ${quota.planName} este mes. Mejorá tu plan o esperá al próximo período.`,
          code: "quota_exceeded",
          usage: quota,
        },
        { status: 429 }
      );
    }

    const history: ConversationHistoryItem[] = Array.isArray(messages)
      ? messages.map((m: { role?: unknown; content?: unknown }) => ({
          role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: String(m.content || ""),
        }))
      : [];

    // Generar respuesta en tiempo real con DeepSeek
    const aiResult = await generateSetterReplyDetailed(
      config || {},
      history,
      userMessage.trim()
    );

    if (aiResult.usage) {
      try {
        await recordAiUsage({
          userId: user.id,
          source: "simulate",
          model: aiResult.model,
          usage: aiResult.usage,
        });
      } catch (usageError) {
        console.error("[AI Usage] Error al registrar consumo del simulador:", usageError);
      }
    }

    return NextResponse.json({
      success: true,
      reply: aiResult.reply,
    });
  } catch (error) {
    console.error("Error en /api/setter/simulate:", error);
    return NextResponse.json(
      { error: "Error al generar la simulación con IA." },
      { status: 500 }
    );
  }
}
