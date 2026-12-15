// web/src/lib/meta-graph.ts
// Llamadas simples (lectura y moderación) a Graph API con el token de Página de una cuenta
// conectada. Los envíos de mensajes con reintentos viven en instagram-api.ts.

import { GRAPH_BASE } from "@/lib/instagram-api";
import { prisma } from "@/lib/db";

export type GraphResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

export async function graphCall<T>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  accessToken: string,
  params: Record<string, string> = {}
): Promise<GraphResult<T>> {
  const url = new URL(`${GRAPH_BASE}/${path.replace(/^\//, "")}`);
  const body = new URLSearchParams(params);

  if (method === "GET" || method === "DELETE") {
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  }

  try {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      },
      body: method === "POST" ? body : undefined,
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
    if (!res.ok || data?.error) {
      return { ok: false, status: res.status || 502, message: data?.error?.message || `HTTP ${res.status}` };
    }
    return { ok: true, data };
  } catch (err) {
    return { ok: false, status: 502, message: err instanceof Error ? err.message : "Error de red" };
  }
}

/** Cuenta de Instagram activa del usuario (la primera no revocada). */
export async function getActiveIgAccount(userId: number) {
  return prisma.igAccount.findFirst({
    where: { userId, revokedAt: null, NOT: { accessToken: "" } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      instagramId: true,
      username: true,
      pageId: true,
      pageName: true,
      profilePictureUrl: true,
      accessToken: true,
    },
  });
}
