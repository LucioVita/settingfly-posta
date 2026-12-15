"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  MessageCircle,
  RefreshCw,
  Reply,
  Send,
  Trash2,
  Users,
} from "lucide-react";

interface PageInfo {
  id: string;
  name?: string | null;
  fanCount: number | null;
  link: string | null;
  pictureUrl: string | null;
}
interface PagePost {
  id: string;
  message?: string;
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
}
interface IgInfo {
  id: string;
  username: string;
  name: string | null;
  profilePictureUrl: string | null;
  followersCount: number | null;
  mediaCount: number | null;
}
interface IgMedia {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  comments_count?: number;
}
interface IgComment {
  id: string;
  text?: string;
  username?: string;
  timestamp?: string;
  hidden?: boolean;
  replies?: { data?: IgComment[] };
}

// Instagram deja de devolver un comentario en /comments cuando se oculta. Guardamos los que
// ocultamos desde Settingfly (por publicación) para poder mostrarlos y volver a hacerlos visibles.
const HIDDEN_KEY = "sf_hidden_comments";
type HiddenStore = Record<string, IgComment[]>;
const readHidden = (): HiddenStore => {
  try {
    return JSON.parse(localStorage.getItem(HIDDEN_KEY) || "{}") as HiddenStore;
  } catch {
    return {};
  }
};
const writeHidden = (store: HiddenStore) => {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(store));
  } catch {
    // Almacenamiento no disponible: solo se pierde la lista local.
  }
};

const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" }) : "";

export default function PostsAndComments() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [page, setPage] = useState<PageInfo | null>(null);
  const [pagePosts, setPagePosts] = useState<PagePost[]>([]);
  const [ig, setIg] = useState<IgInfo | null>(null);
  const [media, setMedia] = useState<IgMedia[]>([]);

  const [selected, setSelected] = useState<IgMedia | null>(null);
  const [comments, setComments] = useState<IgComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<IgComment | null>(null);
  const [replyText, setReplyText] = useState("");
  const [notice, setNotice] = useState<{ text: string; kind: "ok" | "error" } | null>(null);

  const flash = (text: string, kind: "ok" | "error" = "ok") => {
    setNotice({ text, kind });
    setTimeout(() => setNotice(null), 4000);
  };

  // Sin setState síncrono al inicio: se llama desde useEffect.
  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/instagram/posts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "No se pudieron cargar las publicaciones.");
      setPage(data.page);
      setPagePosts(data.pagePosts ?? []);
      setIg(data.instagram);
      setMedia(data.media ?? []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Error al cargar.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadComments = useCallback(async (mediaId: string) => {
    setCommentsLoading(true);
    try {
      const res = await fetch(`/api/instagram/comments?mediaId=${mediaId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "No se pudieron cargar los comentarios.");
      const fetched: IgComment[] = data.comments ?? [];
      const known = new Set(fetched.map((c) => c.id));
      const hiddenHere = (readHidden()[mediaId] ?? []).filter((c) => !known.has(c.id));
      setComments([...fetched, ...hiddenHere.map((c) => ({ ...c, hidden: true }))]);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Error al cargar comentarios.", "error");
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  }, []);

  useEffect(() => {
    // loadPosts solo actualiza el estado después del fetch (asíncrono).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPosts();
  }, [loadPosts]);

  const reload = () => {
    setLoading(true);
    void loadPosts();
  };

  const openMedia = (m: IgMedia) => {
    setSelected(m);
    setReplyTo(null);
    setReplyText("");
    setNewComment("");
    loadComments(m.id);
  };

  const call = async (busy: string, input: RequestInfo, init: RequestInit, okText: string) => {
    if (!selected) return;
    setBusyId(busy);
    try {
      const res = await fetch(input, init);
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "La operación falló.");
      flash(okText);
      await loadComments(selected.id);
      return true;
    } catch (err) {
      flash(err instanceof Error ? err.message : "La operación falló.", "error");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const submitNewComment = async () => {
    if (!selected || !newComment.trim()) return;
    const ok = await call(
      "new",
      "/api/instagram/comments",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId: selected.id, message: newComment.trim() }),
      },
      "Comentario publicado en Instagram."
    );
    if (ok) setNewComment("");
  };

  const submitReply = async () => {
    if (!replyTo || !replyText.trim()) return;
    const ok = await call(
      `reply-${replyTo.id}`,
      "/api/instagram/comments",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId: replyTo.id, message: replyText.trim() }),
      },
      "Respuesta publicada en Instagram."
    );
    if (ok) {
      setReplyTo(null);
      setReplyText("");
    }
  };

  const rememberHidden = (c: IgComment, hidden: boolean) => {
    if (!selected) return;
    const store = readHidden();
    const list = (store[selected.id] ?? []).filter((x) => x.id !== c.id);
    if (hidden) list.push({ id: c.id, text: c.text, username: c.username, timestamp: c.timestamp, hidden: true });
    if (list.length) store[selected.id] = list;
    else delete store[selected.id];
    writeHidden(store);
  };

  const toggleHide = async (c: IgComment) => {
    const willHide = !c.hidden;
    // Se guarda antes de recargar para que el comentario no desaparezca de la lista.
    rememberHidden(c, willHide);
    const ok = await call(
      `hide-${c.id}`,
      "/api/instagram/comments",
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId: c.id, hide: !c.hidden }),
      },
      c.hidden ? "Comentario visible de nuevo." : "Comentario ocultado."
    );
    if (!ok) {
      rememberHidden(c, !willHide);
      if (selected) await loadComments(selected.id);
    }
  };

  const remove = (c: IgComment) => {
    if (!confirm("¿Eliminar este comentario de Instagram?")) return;
    // Se quita de la lista local antes de recargar, para que no reaparezca.
    rememberHidden(c, false);
    return call(
      `del-${c.id}`,
      `/api/instagram/comments?commentId=${c.id}`,
      { method: "DELETE" },
      "Comentario eliminado de Instagram."
    );
  };

  const renderComment = (c: IgComment, isReply = false) => (
    <div
      key={c.id}
      className={`rounded-2xl border border-white/[0.06] p-3 ${isReply ? "ml-6 bg-[#14161b]" : "bg-[#1f232c]"} ${
        c.hidden ? "opacity-60" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-white">@{c.username}</span>
        <span className="text-slate-500">{fmtDate(c.timestamp)}</span>
      </div>
      <p className="text-xs text-slate-200 mt-1 whitespace-pre-wrap break-words">{c.text}</p>
      {c.hidden && <p className="text-[10px] text-amber-400 mt-1">Oculto: solo lo ves vos y quien lo escribió.</p>}
      <div className="flex items-center gap-1.5 mt-2">
        {!isReply && (
          <button
            type="button"
            onClick={() => {
              setReplyTo(c);
              setReplyText("");
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20"
            title="Responder públicamente desde la cuenta del negocio"
          >
            <Reply className="size-3" /> Responder
          </button>
        )}
        <button
          type="button"
          disabled={busyId === `hide-${c.id}`}
          onClick={() => toggleHide(c)}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 disabled:opacity-50"
          title={c.hidden ? "Volver a mostrar el comentario" : "Ocultar el comentario del público"}
        >
          {c.hidden ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
          {c.hidden ? "Mostrar" : "Ocultar"}
        </button>
        <button
          type="button"
          disabled={busyId === `del-${c.id}`}
          onClick={() => remove(c)}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 disabled:opacity-50"
          title="Eliminar el comentario de Instagram"
        >
          <Trash2 className="size-3" /> Eliminar
        </button>
      </div>

      {replyTo?.id === c.id && (
        <div className="mt-2 flex gap-2">
          <input
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitReply()}
            placeholder={`Responder a @${c.username}…`}
            className="flex-1 bg-[#14161b] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4ff00]"
            autoFocus
          />
          <button
            type="button"
            onClick={submitReply}
            disabled={!replyText.trim() || busyId === `reply-${c.id}`}
            className="px-3 rounded-xl bg-[#d4ff00] text-black text-xs font-bold disabled:opacity-40"
          >
            {busyId === `reply-${c.id}` ? <Loader2 className="size-3.5 animate-spin" /> : "Publicar"}
          </button>
        </div>
      )}

      {(c.replies?.data ?? []).length > 0 && (
        <div className="mt-2 space-y-2">{(c.replies?.data ?? []).map((r) => renderComment(r, true))}</div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400 text-sm gap-2">
        <Loader2 className="size-4 animate-spin" /> Cargando publicaciones…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-xl mx-auto mt-10 p-6 rounded-3xl bg-[#1a1d24] border border-white/[0.08] text-center space-y-3">
        <p className="text-sm text-slate-300">{loadError}</p>
        <button type="button" onClick={reload} className="text-xs text-[#d4ff00] underline">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1580px] mx-auto flex flex-col gap-4">
      {notice && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-2.5 rounded-2xl text-xs font-semibold shadow-xl border ${
            notice.kind === "ok"
              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
              : "bg-rose-500/15 text-rose-300 border-rose-500/30"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Identidad: Página de Facebook + cuenta de Instagram */}
      <div className="grid md:grid-cols-2 gap-4">
        {page && (
          <div className="p-4 rounded-3xl bg-[#1a1d24] border border-white/[0.08] flex items-center gap-4">
            {page.pictureUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={page.pictureUrl} alt="" className="size-14 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="size-14 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400">
                <Flag className="size-6" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-blue-400 font-bold flex items-center gap-1">
                <Flag className="size-3" /> Página de Facebook
              </div>
              <div className="text-base font-bold text-white truncate">{page.name}</div>
              <div className="text-[11px] text-slate-400 flex items-center gap-3">
                {page.fanCount !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3" /> {page.fanCount.toLocaleString("es-AR")} seguidores
                  </span>
                )}
                {page.link && (
                  <a href={page.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                    Ver Página <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
        {ig && (
          <div className="p-4 rounded-3xl bg-[#1a1d24] border border-white/[0.08] flex items-center gap-4">
            {ig.profilePictureUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ig.profilePictureUrl} alt="" className="size-14 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="size-14 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600" />
            )}
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-rose-400 font-bold">Cuenta de Instagram</div>
              <div className="text-base font-bold text-white truncate">@{ig.username}</div>
              <div className="text-[11px] text-slate-400 flex gap-3">
                {ig.followersCount !== null && <span>{ig.followersCount.toLocaleString("es-AR")} seguidores</span>}
                {ig.mediaCount !== null && <span>{ig.mediaCount} publicaciones</span>}
              </div>
            </div>
            <button
              type="button"
              onClick={reload}
              className="ml-auto size-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 flex items-center justify-center"
              title="Actualizar"
            >
              <RefreshCw className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* Publicaciones de la Página de Facebook */}
      {pagePosts.length > 0 && (
        <div className="p-4 rounded-3xl bg-[#1a1d24] border border-white/[0.08]">
          <h3 className="text-xs font-bold text-white mb-3">Últimas publicaciones de la Página</h3>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {pagePosts.map((p) => (
              <a
                key={p.id}
                href={p.permalink_url}
                target="_blank"
                rel="noreferrer"
                className="w-52 shrink-0 rounded-2xl bg-[#14161b] border border-white/[0.06] overflow-hidden hover:border-white/20"
              >
                {p.full_picture && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.full_picture} alt="" className="w-full h-28 object-cover" referrerPolicy="no-referrer" />
                )}
                <div className="p-2.5">
                  <p className="text-[11px] text-slate-300 line-clamp-3">{p.message || "(sin texto)"}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{fmtDate(p.created_time)}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Instagram: publicaciones + comentarios */}
      <div className="flex gap-4 min-h-[520px]">
        <div className="flex-1 p-4 rounded-3xl bg-[#1a1d24] border border-white/[0.08]">
          <h3 className="text-xs font-bold text-white mb-3">Publicaciones de Instagram</h3>
          {media.length === 0 ? (
            <p className="text-xs text-slate-500">Esta cuenta todavía no tiene publicaciones.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {media.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => openMedia(m)}
                  className={`text-left rounded-2xl overflow-hidden border bg-[#14161b] transition-all ${
                    selected?.id === m.id ? "border-[#d4ff00] ring-1 ring-[#d4ff00]/40" : "border-white/[0.06] hover:border-white/20"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url}
                    alt=""
                    className="w-full aspect-square object-cover bg-black/40"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-2">
                    <p className="text-[11px] text-slate-300 line-clamp-2">{m.caption || "(sin texto)"}</p>
                    <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                      <MessageCircle className="size-3" /> {m.comments_count ?? 0} comentarios
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-[420px] shrink-0 p-4 rounded-3xl bg-[#1a1d24] border border-white/[0.08] flex flex-col">
          {!selected ? (
            <div className="m-auto text-center text-xs text-slate-500 px-6">
              Elegí una publicación para ver y moderar sus comentarios.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-white">Comentarios</h3>
                {selected.permalink && (
                  <a
                    href={selected.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1"
                  >
                    Abrir en Instagram <ExternalLink className="size-3" />
                  </a>
                )}
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {commentsLoading ? (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Loader2 className="size-3.5 animate-spin" /> Cargando comentarios…
                  </div>
                ) : comments.length === 0 ? (
                  <p className="text-xs text-slate-500">Esta publicación no tiene comentarios.</p>
                ) : (
                  comments.map((c) => renderComment(c))
                )}
              </div>

              <div className="pt-3 mt-3 border-t border-white/[0.06]">
                <label className="text-[10px] text-slate-400">Comentar como @{ig?.username}</label>
                <div className="mt-1 flex gap-2">
                  <input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && submitNewComment()}
                    placeholder="Escribí un comentario…"
                    className="flex-1 bg-[#14161b] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4ff00]"
                  />
                  <button
                    type="button"
                    onClick={submitNewComment}
                    disabled={!newComment.trim() || busyId === "new"}
                    className="px-3 rounded-xl bg-[#d4ff00] text-black disabled:opacity-40"
                    title="Publicar comentario en Instagram"
                  >
                    {busyId === "new" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
