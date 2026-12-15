// web/src/app/api/auth/meta/data-deletion/route.ts
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { decodeSignedRequest } from "@/lib/meta-webhook";

/**
 * Meta Data Deletion Request Callback.
 * https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback
 *
 * Meta envía un `signed_request` con el `user_id` (app-scoped) de la persona. Borramos todo lo
 * que obtuvimos de Meta para ese usuario: cuentas de Instagram vinculadas (tokens incluidos) y,
 * por cascada, sus conversaciones. Devolvemos una URL de estado y un código de confirmación.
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

    const confirmationCode = crypto.randomBytes(8).toString("hex").toUpperCase();

    const request = await prisma.dataDeletionRequest.create({
      data: { confirmationCode, facebookUserId, status: "pending" },
    });

    // Las conversaciones se eliminan por cascada (Conversation.igAccount onDelete: Cascade).
    const deleted = await prisma.igAccount.deleteMany({ where: { facebookUserId } });

    await prisma.dataDeletionRequest.update({
      where: { id: request.id },
      data: {
        status: "completed",
        deletedAccounts: deleted.count,
        completedAt: new Date(),
      },
    });

    console.log(
      `[Meta Data Deletion] user_id ${facebookUserId}: ${deleted.count} cuenta(s) eliminada(s). Código ${confirmationCode}.`
    );

    const appUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "https://settingfly.com";

    return NextResponse.json({
      url: `${appUrl}/privacy/deletion?code=${confirmationCode}`,
      confirmation_code: confirmationCode,
    });
  } catch (error) {
    console.error("[Meta Data Deletion Error]:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
