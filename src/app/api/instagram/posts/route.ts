// web/src/app/api/instagram/posts/route.ts
// Identidad y publicaciones recientes de la Página de Facebook y de la cuenta de Instagram
// conectadas (pages_read_engagement + instagram_basic).
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getActiveIgAccount, graphCall } from "@/lib/meta-graph";

interface PageInfo {
  id: string;
  name?: string;
  fan_count?: number;
  link?: string;
  picture?: { data?: { url?: string } };
}
interface PagePost {
  id: string;
  message?: string;
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
}
interface IgProfile {
  id: string;
  username?: string;
  name?: string;
  profile_picture_url?: string;
  followers_count?: number;
  media_count?: number;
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

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const account = await getActiveIgAccount(user.id);
  if (!account) {
    return NextResponse.json({ error: "No hay ninguna cuenta de Instagram conectada." }, { status: 404 });
  }

  const token = account.accessToken;
  const [page, pagePosts, profile, media] = await Promise.all([
    account.pageId
      ? graphCall<PageInfo>("GET", account.pageId, token, {
          fields: "id,name,fan_count,link,picture.type(large){url}",
        })
      : null,
    account.pageId
      ? graphCall<{ data?: PagePost[] }>("GET", `${account.pageId}/posts`, token, {
          fields: "id,message,created_time,full_picture,permalink_url",
          limit: "6",
        })
      : null,
    graphCall<IgProfile>("GET", account.instagramId, token, {
      fields: "id,username,name,profile_picture_url,followers_count,media_count",
    }),
    graphCall<{ data?: IgMedia[] }>("GET", `${account.instagramId}/media`, token, {
      fields: "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,comments_count",
      limit: "12",
    }),
  ]);

  const errors = [page, pagePosts, profile, media]
    .filter((r): r is { ok: false; status: number; message: string } => !!r && !r.ok)
    .map((r) => r.message);
  if (errors.length) console.warn(`[Posts] Errores de Graph API para @${account.username}:`, errors);

  return NextResponse.json({
    page:
      page && page.ok
        ? {
            id: page.data.id,
            name: page.data.name ?? account.pageName,
            fanCount: page.data.fan_count ?? null,
            link: page.data.link ?? null,
            pictureUrl: page.data.picture?.data?.url ?? null,
          }
        : account.pageId
          ? { id: account.pageId, name: account.pageName, fanCount: null, link: null, pictureUrl: null }
          : null,
    pagePosts: pagePosts && pagePosts.ok ? (pagePosts.data.data ?? []) : [],
    instagram:
      profile.ok
        ? {
            id: profile.data.id,
            username: profile.data.username ?? account.username,
            name: profile.data.name ?? null,
            profilePictureUrl: profile.data.profile_picture_url ?? account.profilePictureUrl,
            followersCount: profile.data.followers_count ?? null,
            mediaCount: profile.data.media_count ?? null,
          }
        : {
            id: account.instagramId,
            username: account.username,
            name: null,
            profilePictureUrl: account.profilePictureUrl,
            followersCount: null,
            mediaCount: null,
          },
    media: media.ok ? (media.data.data ?? []) : [],
    errors,
  });
}
