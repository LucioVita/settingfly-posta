// web/src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { isPlanKey, PlanKey } from "@/lib/plans";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const rawPlan = typeof body?.plan === "string" ? body.plan.trim().toLowerCase() : "free";
    const selectedPlan: PlanKey = isPlanKey(rawPlan) ? rawPlan : "free";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Ingresá tu nombre (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Ingresá un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con ese correo." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    // El usuario siempre arranca en "free" hasta que el webhook de pago confirme
    // un plan pago (Starter / Pro / Agencia).
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        plan: "free",
        subscriptionStatus: "none",
      },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        subscriptionStatus: true,
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        success: true,
        user,
        selectedPlan,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en /api/auth/register:", error);
    return NextResponse.json(
      { error: "No se pudo crear la cuenta. Intentá de nuevo." },
      { status: 500 }
    );
  }
}
