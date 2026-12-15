// web/src/app/api/auth/meta/deauthorize/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { decodeSignedRequest } from "@/lib/meta-webhook";

/**
 * Meta Deauthorize Callback.
 * Se dispara cuando un usuario quita la app desde su configuración de Facebook.
 *
 * Marcamos como revocadas las cuentas de Instagram que conectó ese usuario y descartamos
 * su token (ya no es válido y no debe conservarse). La IA deja de responder en esas cuentas.
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const signedRequest = formData.get("signed_request");

    if (typeof signedRequest !== "string" || !signedRequest) {
      return NextResponse.json({ error: "Missing signed_request" }, { status: 400 });
    }

    const data = decodeSignedRequest(signedRequest);
    const facebookUserId = data?.user_id ? String(data.user_id) : null;
    if (!facebookUserId) {
      return NextResponse.json({ error: "Invalid signed_request" }, { status: 401 });
    }

    const now = new Date();
    const result = await prisma.igAccount.updateMany({
      where: { facebookUserId },
      data: { revokedAt: now, lastErrorAt: now, lastErrorKind: "auth", accessToken: "" },
    });

    console.log(
      `[Meta Deauthorize] user_id ${facebookUserId}: ${result.count} cuenta(s) marcada(s) como revocada(s).`
    );

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("[Meta Deauthorize Error]:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
