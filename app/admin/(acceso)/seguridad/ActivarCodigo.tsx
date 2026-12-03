"use client";

// Activar el segundo factor (TOTP de Supabase): escanear el QR con la app de códigos y confirmar con el primer código.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShieldCheck, Smartphone } from "lucide-react";
import { supabaseNavegador } from "@/lib/supabase/client";
import { CampoCodigo } from "@/components/admin/CampoCodigo";

type Alta = { factorId: string; qr: string; secreto: string };

export function ActivarCodigo() {
  const router = useRouter();
  const [alta, setAlta] = useState<Alta | null>(null);
  const [errorAlta, setErrorAlta] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verificando, setVerificando] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const supabase = supabaseNavegador();
    if (!supabase) return;
    let activo = true;
    (async () => {
      // Un alta a medias (se cerró la pantalla antes de confirmar) bloquea una nueva: se limpia primero.
      const { data: lista } = await supabase.auth.mfa.listFactors();
      for (const f of lista?.all ?? []) {
        if (f.factor_type === "totp" && f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data, error: e } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Panel Yo Soy ${Date.now()}` });
      if (!activo) return;
      if (e || !data) {
        console.warn("[admin] no se pudo preparar el código de seguridad", e?.status);
        setErrorAlta(true);
        return;
      }
      setAlta({ factorId: data.id, qr: data.totp.qr_code, secreto: data.totp.secret });
    })();
    return () => {
      activo = false;
    };
  }, [intento]);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alta || verificando) return;
    if (codigo.length !== 6) {
      setError("Escribe los 6 números que muestra tu app de códigos.");
      return;
    }
    const supabase = supabaseNavegador();
    if (!supabase) return;
    setVerificando(true);
    setError(null);
    const { error: e2 } = await supabase.auth.mfa.challengeAndVerify({ factorId: alta.factorId, code: codigo });
    if (e2) {
      setVerificando(false);
      setError("Ese código no coincide o ya cambió. Escribe el que se ve ahora en tu app (cambia cada 30 segundos).");
      return;
    }
    router.replace("/admin");
    router.refresh();
  };

  return (
    <section className="rounded-[var(--radius-card)] bg-[var(--surface)] p-6 shadow-[var(--shadow-2)]">
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--chip-bg)]">
        <ShieldCheck size={24} color="var(--accent)" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold leading-tight [font-family:var(--font-display)]">Protege tu panel con un código</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Solo se hace una vez. Así, aunque alguien supiera tu correo, no podría ver tus números sin tu celular.
      </p>

      <ol className="mt-6 flex flex-col gap-4 text-sm">
        <li className="flex gap-3">
          <Smartphone size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>
            Instala en tu celular <strong className="font-semibold">Google Authenticator</strong> (gratis en la tienda de apps) y toca <strong className="font-semibold">+</strong> →{" "}
            <strong className="font-semibold">Escanear un código QR</strong>.
          </span>
        </li>
      </ol>

      <div className="mt-4 flex min-h-56 items-center justify-center rounded-[var(--radius-card)] bg-[var(--bg)] p-4">
        {alta ? (
          // eslint-disable-next-line @next/next/no-img-element -- el QR llega como imagen SVG en línea (data:), no hay archivo que optimizar
          <img src={alta.qr} alt="Código QR para tu app de seguridad" width={192} height={192} className="size-48" />
        ) : errorAlta ? (
          <div className="text-center text-sm">
            <p className="font-semibold">No pudimos preparar tu código.</p>
            <p className="mt-1 text-[var(--text-secondary)]">Revisa tu conexión e inténtalo otra vez.</p>
            <button
              type="button"
              onClick={() => {
                setErrorAlta(false);
                setIntento((n) => n + 1);
              }}
              className="mt-3 min-h-11 rounded-[var(--radius-button)] bg-[var(--surface)] px-4 font-semibold shadow-[var(--shadow-1)]"
            >
              Volver a intentar
            </button>
          </div>
        ) : (
          <LoaderCircle size={28} className="animate-spin text-[var(--accent)] motion-reduce:animate-none" aria-label="Preparando tu código" />
        )}
      </div>
      {alta && (
        <details className="mt-2 text-sm text-[var(--text-secondary)]">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">¿No puedes escanear? Escribe esta clave</summary>
          <code className="block break-all rounded-[var(--radius-button)] bg-[var(--bg)] p-3 text-[var(--text-primary)]">{alta.secreto}</code>
        </details>
      )}

      <form onSubmit={confirmar} className="mt-6" noValidate>
        <CampoCodigo valor={codigo} onCambio={(v) => { setCodigo(v); setError(null); }} error={error} deshabilitado={!alta || verificando} />
        <button
          type="submit"
          disabled={!alta || verificando}
          aria-busy={verificando}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-accent)] [background:var(--cta-cobre)] disabled:opacity-60"
        >
          {verificando ? <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
          {verificando ? "Comprobando…" : "Activar y entrar al panel"}
        </button>
      </form>
    </section>
  );
}
