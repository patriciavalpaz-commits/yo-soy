"use client";

// "Eliminar mi cuenta" en Yo: confirmación explícita (acción irreversible) y aviso honesto si tiene un plan que cobra,
// porque borrar la cuenta no cancela el cobro en Hotmart.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, LoaderCircle, Trash2 } from "lucide-react";
import { PORTAL_HOTMART } from "@/lib/suscripcion";
import { borrarCopiasSinConexion } from "@/components/comun/RegistrarSW";

const CLAVES_LOCALES = ["yosoy:onboarding", "yosoy:plan", "yosoy:pausas", "yosoy:fondo", "yosoy:biblia", "yosoy:acceso", "yosoy:lectura", "yosoy:favoritos", "yosoy:tema"];

type Paso = "cerrado" | "confirmar" | "plan" | "error";

export function EliminarCuenta() {
  const router = useRouter();
  const [paso, setPaso] = useState<Paso>("cerrado");
  const [enviando, setEnviando] = useState(false);

  const eliminar = async (aunConPlan: boolean) => {
    if (enviando) return;
    setEnviando(true);
    try {
      const r = await fetch("/api/cuenta/eliminar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirmo: true, aunConPlan }) });
      if (r.status === 409) {
        setPaso("plan");
        return;
      }
      if (!r.ok) {
        setPaso("error");
        return;
      }
      borrarCopiasSinConexion();
      try {
        for (const c of CLAVES_LOCALES) localStorage.removeItem(c);
      } catch {
        // el celular no deja tocar su almacenamiento: la cuenta ya se borró en el servidor, que es lo que importa
      }
      router.push("/?cuenta=eliminada");
    } catch {
      setPaso("error");
    } finally {
      setEnviando(false);
    }
  };

  if (paso === "cerrado") {
    return (
      <button type="button" onClick={() => setPaso("confirmar")} className="mt-2 flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--error)]">
        <Trash2 size={16} aria-hidden="true" /> Eliminar mi cuenta y mis datos
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-labelledby="titulo-eliminar" className="mt-2 rounded-[var(--radius-card)] border border-[var(--error)] bg-[var(--surface)] p-4">
      {paso === "plan" ? (
        <>
          <p id="titulo-eliminar" className="text-sm font-semibold">Tienes un plan que todavía puede cobrarse</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Borrar tu cuenta no cancela tu suscripción en Hotmart. Cancélala primero para que no te vuelvan a cobrar, y después elimina tu cuenta.
          </p>
          <a href={PORTAL_HOTMART} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--accent)]">
            Cancelar en Hotmart <ExternalLink size={14} aria-hidden="true" />
          </a>
        </>
      ) : paso === "error" ? (
        <p id="titulo-eliminar" role="alert" className="text-sm">
          <strong className="font-semibold">No pudimos eliminar tu cuenta ahora.</strong> Revisa tu conexión e inténtalo otra vez, o escríbenos a
          hola@yosoycondios.com y lo hacemos por ti.
        </p>
      ) : (
        <>
          <p id="titulo-eliminar" className="text-sm font-semibold">¿Eliminar tu cuenta para siempre?</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Se borran tu correo, tus respuestas, tus pausas, tu racha y tus versículos guardados. No se puede deshacer.
          </p>
        </>
      )}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setPaso("cerrado")} className="min-h-11 flex-1 rounded-[var(--radius-button)] bg-[var(--bg)] text-sm font-semibold">
          Mejor no
        </button>
        <button
          type="button"
          onClick={() => eliminar(paso === "plan")}
          disabled={enviando}
          aria-busy={enviando}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--error)] text-sm font-semibold text-[var(--on-accent)] disabled:opacity-60"
        >
          {enviando && <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {paso === "plan" ? "Eliminar de todos modos" : "Sí, eliminar"}
        </button>
      </div>
    </div>
  );
}
