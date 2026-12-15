import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, SearchX, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";

export const metadata = {
  title: "Estado de eliminación de datos | Settingfly",
  description: "Consulta el estado de tu solicitud de eliminación de datos de Settingfly.",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

async function DeletionStatus({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).code;
  const code = (Array.isArray(raw) ? raw[0] : raw)?.trim().toUpperCase() ?? "";

  if (!code) {
    return (
      <p className="text-slate-400">
        Ingresá a esta página desde el enlace que te dio Facebook, que incluye tu código de
        confirmación.
      </p>
    );
  }

  const request = /^[A-F0-9]{8,32}$/.test(code)
    ? await prisma.dataDeletionRequest.findUnique({
        where: { confirmationCode: code },
        select: { status: true, createdAt: true, completedAt: true },
      })
    : null;

  if (!request) {
    return (
      <div className="flex items-start gap-3">
        <SearchX className="size-5 text-amber-400 shrink-0 mt-0.5" />
        <p>
          No encontramos ninguna solicitud con el código <code className="text-white">{code}</code>.
          Verificá que esté completo o escribinos a soporte@settingfly.com.
        </p>
      </div>
    );
  }

  const done = request.status === "completed";
  const fmt = (d: Date) =>
    d.toLocaleString("es-AR", { dateStyle: "long", timeStyle: "short", timeZone: "America/Argentina/Buenos_Aires" });

  return (
    <div className="flex items-start gap-3">
      {done ? (
        <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
      ) : (
        <Clock className="size-5 text-amber-400 shrink-0 mt-0.5" />
      )}
      <div className="space-y-1">
        <p className="font-semibold text-white">
          {done ? "Eliminación completada" : "Eliminación en proceso"}
        </p>
        <p>Código de confirmación: <code className="text-white">{code}</code></p>
        <p>Solicitud recibida: {fmt(request.createdAt)}</p>
        {request.completedAt && <p>Completada: {fmt(request.completedAt)}</p>}
        {done && (
          <p className="text-slate-400 pt-2">
            Eliminamos las cuentas de Instagram vinculadas, sus tokens de acceso y el historial de
            conversaciones obtenidos a través de Meta.
          </p>
        )}
      </div>
    </div>
  );
}

export default function DataDeletionStatusPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="min-h-screen bg-[#07090E] text-slate-200 antialiased py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="border-b border-white/[0.08] pb-6">
          <Link
            href="/privacy"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="size-4" /> Política de Privacidad
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Trash2 className="size-7" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Estado de eliminación de datos
            </h1>
          </div>
        </div>

        <div className="text-sm text-slate-300 leading-relaxed bg-[#0D1117] border border-white/[0.06] rounded-2xl p-6 sm:p-8">
          <Suspense fallback={<p className="text-slate-500">Consultando…</p>}>
            <DeletionStatus searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
