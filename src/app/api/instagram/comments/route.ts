// web/src/app/api/instagram/comments/route.ts
// Moderación de comentarios de la cuenta de Instagram conectada (instagram_manage_comments):
//   GET    ?mediaId=          -> comentarios (y respuestas) de una publicación
//   POST   { mediaId, message }   -> comentario nuevo de la cuenta en la publicación
//   POST   { commentId, message } -> respuesta a un comentario
//   PATCH  { commentId, hide }    -> ocultar / mostrar
//   DELETE ?commentId=        -> eliminar
// Todas las llamadas usan el token de la propia cuenta: Meta solo permite operar sobre
// publicaciones y comentarios de esa cuenta.
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getActiveIgAccount, graphCall } from "@/lib/meta-graph";

const ID_RE = /^\d{5,30}$/;

interface IgComment {
  id: string;
  text?: string;
  username?: string;
  timestamp?: string;
  hidden?: boolean;
  replies?: { data?: IgComment[] };
}

async function requireAccount() {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  const account = await getActiveIgAccount(user.id);
  if (!account) {
    return {
      error: NextResponse.json({ error: "No hay ninguna cuenta de Instagram conectada." }, { status: 404 }),
    };
  }
  return { account };
}

function fail(message: string, status = 502) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: Request) {
  const { account, error } = await requireAccount();
  if (error) return error;

  const mediaId = new URL(request.url).searchParams.get("mediaId") || "";
  if (!ID_RE.test(mediaId)) return fail("mediaId inválido.", 400);

  const res = await graphCall<{ data?: IgComment[] }>("GET", `${mediaId}/comments`, account.accessToken, {
    fields: "id,text,username,timestamp,hidden,replies{id,text,username,timestamp,hidden}",
    limit: "50",
  });
  if (!res.ok) return fail(res.message, res.status);

  return NextResponse.json({ comments: res.data.data ?? [], accountUsername: account.username });
}

export async function POST(request: Request) {
  const { account, error } = await requireAccount();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const message = String(body?.message || "").trim();
  const mediaId = String(body?.mediaId || "");
  const commentId = String(body?.commentId || "");

  if (!message) return fail("El comentario no puede estar vacío.", 400);
  if (message.length > 2200) return fail("El comentario es demasiado largo.", 400);

  let res;
  if (ID_RE.test(commentId)) {
    res = await graphCall<{ id: string }>("POST", `${commentId}/replies`, account.accessToken, { message });
  } else if (ID_RE.test(mediaId)) {
    res = await graphCall<{ id: string }>("POST", `${mediaId}/comments`, account.accessToken, { message });
  } else {
    return fail("Falta mediaId o commentId.", 400);
  }

  if (!res.ok) return fail(res.message, res.status);
  return NextResponse.json({ success: true, id: res.data.id });
}

export async function PATCH(request: Request) {
  const { account, error } = await requireAccount();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const commentId = String(body?.commentId || "");
  if (!ID_RE.test(commentId)) return fail("commentId inválido.", 400);

  const hide = Boolean(body?.hide);
  const res = await graphCall<{ success?: boolean }>("POST", commentId, account.accessToken, {
    hide: hide ? "true" : "false",
  });
  if (!res.ok) return fail(res.message, res.status);
  return NextResponse.json({ success: true, hidden: hide });
}

export async function DELETE(request: Request) {
  const { account, error } = await requireAccount();
  if (error) return error;

  const commentId = new URL(request.url).searchParams.get("commentId") || "";
  if (!ID_RE.test(commentId)) return fail("commentId inválido.", 400);

  const res = await graphCall<{ success?: boolean }>("DELETE", commentId, account.accessToken);
  if (!res.ok) return fail(res.message, res.status);
  return NextResponse.json({ success: true });
}
