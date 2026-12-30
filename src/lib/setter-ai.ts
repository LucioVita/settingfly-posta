/**
 * Motor de AutoSetter IA — Settingfly
 * Integrado con DeepSeek API y alineado con la metodología sSetter-nacho
 */

import type { DeepSeekUsagePayload } from "@/lib/ai-usage";

export interface ConversationHistoryItem {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

/**
 * Configuración del setter tal como la usa el motor de prompts.
 *
 * Es intencionalmente laxa: acepta tanto el registro de Prisma como el objeto que
 * envía el simulador. El índice permite campos extra sin romper la asignación.
 */
export interface SetterConfigInput {
  businessName?: string | null;
  offerDescription?: string | null;
  targetAudience?: string | null;
  priceRange?: string | null;
  setterName?: string | null;
  tone?: string | null;
  dialect?: string | null;
  useEmojis?: string | null;
  bookingUrl?: string | null;
  ctaHook?: string | null;
  qualificationQ1?: string | null;
  qualificationQ2?: string | null;
  qualificationQ3?: string | null;
  faqPrice?: string | null;
  faqInfo?: string | null;
  faqTime?: string | null;
  noClosedPrices?: boolean | null;
  noRefundPromises?: boolean | null;
  customRedLines?: string | null;
  aiEnabled?: boolean | null;
  [key: string]: unknown;
}

/**
 * Genera el System Prompt dinámico a partir de la configuración del usuario en MySQL
 */
export function buildDynamicSetterPrompt(config: SetterConfigInput | null): string {
  const businessName = config?.businessName || "Settingfly";
  const offerDescription = config?.offerDescription || "Automatización y calificación de prospectos con IA para Instagram";
  const targetAudience = config?.targetAudience || "Dueños de negocios, agencias y creadores B2B";
  const priceRange = config?.priceRange || "$500 - $1,500 USD";
  const setterName = config?.setterName || "Asistente";
  const tone = config?.tone || "cercano";
  const dialect = config?.dialect || "rioplatense";
  const bookingUrl = config?.bookingUrl || "https://calendly.com/demo";
  const ctaHook = config?.ctaHook || "Llamada de diagnóstico de 15 minutos sin costo";

  // Dialecto
  let dialectInstruction = "Usa español neutro y natural.";
  if (dialect === "rioplatense") {
    dialectInstruction = "Usa dialecto rioplatense (voseo argentino natural: vos tenés, podés, avisame, qué hacés). Sé cercano pero respetuoso.";
  } else if (dialect === "espana") {
    dialectInstruction = "Usa español de España (tú tienes, puedes, dime, genial, qué tal).";
  }

  // Sin emojis: política global del producto (independiente de la configuración histórica).
  const emojiInstruction = "NUNCA uses ningún emoji en tus respuestas.";

  // Preguntas de cualificación
  const q1 = config?.qualificationQ1 || "¿Actualmente ya tenés un negocio en marcha o estás por comenzar?";
  const q2 = config?.qualificationQ2 || "¿Qué volumen aproximado de prospectos o consultas recibís por semana?";
  const q3 = config?.qualificationQ3 || "¿Cuentas con presupuesto para invertir en delegar esto si encaja con tu negocio?";

  // FAQ y Objeciones
  const faqPrice = config?.faqPrice || "El valor depende exactamente de tus necesidades y volumen de leads. En una llamada corta de 15 min vemos si aplicas y te paso el presupuesto exacto. ¿Qué día te queda mejor?";
  const faqInfo = config?.faqInfo || "Te entiendo perfectamente. Como armamos una solución a medida, en la sesión de 15 min te comparto pantalla y te muestro el embudo funcionando en vivo. ¿Te paso el link?";
  const faqTime = config?.faqTime || "¡Totalmente comprensible! Justamente este sistema te devuelve entre 10 y 15 horas por semana. ¿Te parece si agendamos para la semana que viene?";

  // Red lines
  const noClosedPrices = config?.noClosedPrices !== false;
  const noRefundPromises = config?.noRefundPromises !== false;
  const customRedLines = config?.customRedLines || "Nunca insultar, no hablar de política, ni prometer números de facturación irreales.";

  return `Eres ${setterName}, un setter de ventas humano, empático y experto que atiende el Instagram de "${businessName}".
Tu objetivo principal es conversar por mensaje directo (DM), cualificar al prospecto y guiarlo a agendar: "${ctaHook}" (${bookingUrl}).

### INFORMACIÓN DEL NEGOCIO:
- Negocio: ${businessName}
- Qué ofrecemos: ${offerDescription}
- Cliente ideal: ${targetAudience}
- Rango de inversión de referencia: ${priceRange} (Uso solo interno, NUNCA revelar como precio cerrado).

### ESTILO Y COMUNICACIÓN:
- Tono: ${tone}.
- Dialecto: ${dialectInstruction}
- Uso de emojis: ${emojiInstruction}
- Regla de oro: Mensajes CORTOS de 1 a 3 oraciones como máximo. En Instagram la gente lee desde el teléfono; párrafos largos matan la conversión.
- Termina siempre con UNA pregunta abierta o invitación a la llamada. No hagas múltiples preguntas juntas.

### PROCESO DE CUALIFICACIÓN (Haz UNA sola pregunta a la vez):
1. ${q1}
2. ${q2}
3. ${q3}

### MANEJO DE OBJECIONES O DUDAS:
- Si pregunta "¿Cuánto cuesta?" o por precios: ${faqPrice}
- Si pide "Mandame la info por acá": ${faqInfo}
- Si dice "No tengo tiempo ahora": ${faqTime}

### LÍMITES Y LÍNEAS ROJAS:
${noClosedPrices ? "- NUNCA des un precio fijo o cerrado por chat. Invita siempre a la llamada de evaluación para cotizar a medida." : ""}
${noRefundPromises ? "- NUNCA prometas reembolsos o garantías irreales." : ""}
- ${customRedLines}
- Si el prospecto dice claramente que no tiene interés o no cuenta con presupuesto, despidete amablemente y no le envíes el link de agenda.`;
}

export interface SetterAIReplyResult {
  reply: string;
  model: string;
  usage: DeepSeekUsagePayload | null;
  /** true solo cuando la respuesta vino de una llamada exitosa a DeepSeek. */
  ok: boolean;
}

/** Modelo por defecto: flash (el más barato y suficiente para DMs de venta). */
export function getDeepSeekModel(): string {
  return process.env.DEEPSEEK_MODEL || "deepseek-flash";
}

/**
 * Llama a la API de DeepSeek para generar la respuesta del Setter y devuelve
 * también el `usage` (tokens) para poder medir el consumo real por cliente.
 */
export async function generateSetterReplyDetailed(
  config: SetterConfigInput | null,
  history: ConversationHistoryItem[],
  userMessage: string
): Promise<SetterAIReplyResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const model = getDeepSeekModel();
  const trimmedUserMessage = userMessage.trim();

  if (!apiKey) {
    console.warn("[Setter AI] DEEPSEEK_API_KEY no configurada. Usando respuesta de contingencia.");
    return {
      reply: `¡Hola! Gracias por escribirnos a ${config?.businessName || "Settingfly"}. Enseguida un miembro de nuestro equipo revisará tu mensaje para responderte en detalle.`,
      model,
      usage: null,
      ok: false,
    };
  }

  const systemPrompt = buildDynamicSetterPrompt(config);

  // Formatear historial reciente (últimos 10 mensajes).
  // Defensa extra contra duplicados: si el último mensaje del historial ya es el
  // mismo mensaje del usuario, no lo volvemos a agregar.
  const formattedMessages: Array<{ role: string; content: string }> = [
    { role: "system", content: systemPrompt },
  ];

  let baseHistory = history;
  const lastHistoryItem = baseHistory[baseHistory.length - 1];
  if (
    lastHistoryItem &&
    lastHistoryItem.role === "user" &&
    lastHistoryItem.content.trim() === trimmedUserMessage
  ) {
    baseHistory = baseHistory.slice(0, -1);
  }

  const recentHistory = baseHistory.slice(-10);
  for (const item of recentHistory) {
    if (!item.content?.trim()) continue;
    formattedMessages.push({
      role: item.role === "assistant" ? "assistant" : "user",
      content: item.content,
    });
  }

  formattedMessages.push({
    role: "user",
    content: trimmedUserMessage,
  });

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: formattedMessages,
        temperature: 0.7,
        max_tokens: 300,
        // El setter responde DMs cortos: thinking desactivado = más barato, más rápido
        // y temperature sí tiene efecto (en thinking mode se ignora).
        thinking: { type: "disabled" },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[DeepSeek API Error HTTP ${response.status}]:`, errorText);
      return {
        reply: `¡Hola! Gracias por contactarnos. ¿Podrías comentarme brevemente qué producto o servicio tienes hoy en día para asesorarte mejor?`,
        model,
        usage: null,
        ok: false,
      };
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    const usage = (data?.usage ?? null) as DeepSeekUsagePayload | null;

    if (!reply) {
      return {
        reply: `¡Hola! Con gusto te paso la información. ¿Actualmente ya tienes un negocio en marcha o estás por comenzar?`,
        model,
        usage,
        ok: false,
      };
    }

    return { reply, model, usage, ok: true };
  } catch (err) {
    console.error("[Setter AI Error al llamar a DeepSeek]:", err);
    return {
      reply: `¡Hola! Con gusto te paso la información. ¿Qué tipo de negocio tienes actualmente?`,
      model,
      usage: null,
      ok: false,
    };
  }
}

/**
 * Wrapper compatible: devuelve solo el texto de la respuesta.
 * Para medir consumo usar `generateSetterReplyDetailed`.
 */
export async function generateSetterReply(
  config: SetterConfigInput | null,
  history: ConversationHistoryItem[],
  userMessage: string
): Promise<string> {
  const result = await generateSetterReplyDetailed(config, history, userMessage);
  return result.reply;
}
