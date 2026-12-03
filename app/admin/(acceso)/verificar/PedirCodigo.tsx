"use client";

// Segundo paso de cada sesión nueva del panel: el código de 6 números de la app de seguridad (sube la sesión a aal2).
import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LoaderCircle } from "lucide-react";
import { supabaseNavegador } from "@/lib/supabase/client";
import { CampoCodigo } from "@/components/admin/CampoCodigo";

export function PedirCodigo() {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verificando, setVerificando] = useState(false);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verificando) return;
    if (codigo.length !== 6) {
      setError("Escribe los 6 números que muestra tu app de códigos.");
      return;
    }
    const supabase = supabaseNavegador();
    if (!supabase) return;
    setVerificando(true);
    setError(null);
    const { data } = await supabase.auth.mfa.listFactors();
    const factor = data?.totp.find((f) => f.status === "verified");
    if (!factor) {
      router.replace("/admin/seguridad");
      return;
    }
    const { error: e2 } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: codigo });
    if (e2) {
      setVerificando(false);
      setError(
        e2.status === 429
          ? "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar."
          : "Ese código no coincide o ya cambió. Escribe el que se ve ahora en tu app (cambia cada 30 segundos).",
      );
      return;
    }
    router.replace("/admin");
    router.refresh();
  };

  return (
    <section className="rounded-[var(--radius-card)] bg-[var(--surface)] p-6 shadow-[var(--shadow-2)]">
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--chip-bg)]">
        <KeyRound size={24} color="var(--accent)" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold leading-tight [font-family:var(--font-display)]">Tu código de seguridad</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">Abre Google Authenticator en tu celular y escribe el código de Yo Soy.</p>
      <form onSubmit={confirmar} className="mt-6" noValidate>
        <CampoCodigo valor={codigo} onCambio={(v) => { setCodigo(v); setError(null); }} error={error} deshabilitado={verificando} />
        <button
          type="submit"
          disabled={verificando}
          aria-busy={verificando}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-accent)] [background:var(--cta-cobre)] disabled:opacity-60"
        >
          {verificando ? <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
          {verificando ? "Comprobando…" : "Entrar al panel"}
        </button>
      </form>
    </section>
  );
}
