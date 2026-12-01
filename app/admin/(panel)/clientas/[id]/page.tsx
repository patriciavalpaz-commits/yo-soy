// FICHA de una clienta: su plan real, su uso, y las acciones seguras (reenviar acceso, regalo de acceso).
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { canalDe, grupoDe, NOMBRE_CANAL, usd, uso } from "@/lib/admin/metricas";
import { darCortesia, quitarCortesia, reenviarAcceso } from "@/lib/admin/acciones";
import { Bloque, Insignia, Tarjeta } from "@/components/admin/ui";
import { AccionesClienta } from "@/components/admin/Formularios";
import { ETIQUETA_GRUPO } from "@/components/admin/etiquetas";

const fecha = (iso: string | null | undefined) =>
  iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }) : "—";

export default async function FichaClienta({ params }: { params: Promise<{ id: string }> }) {
  await requerirAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const d = await cargarDatos();
  const x = d.usuarias.find((u) => u.id === id);
  if (!x) notFound();
  const s = d.suscripciones.find((f) => f.user_id === id);
  const grupo = grupoDe(s, d.ahora);
  const e = ETIQUETA_GRUPO[grupo];
  const u = uso(d);
  const pagos = d.transacciones.filter((t) => t.user_id === id).sort((a, b) => b.ocurrio.localeCompare(a.ocurrio));
  const ultimas = d.pausas.filter((p) => p.user_id === id).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 7);
  const pagado = s ? ["activa", "prueba", "atrasada"].includes(s.estado) || (s.estado === "cancelada" && s.vence !== null && new Date(s.vence) > d.ahora) : false;

  return (
    <>
      <Link href="/admin/clientas" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--accent)]">
        <ArrowLeft size={16} aria-hidden="true" /> Todas las clientas
      </Link>
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 truncate text-3xl font-semibold [font-family:var(--font-display)]">{x.nombre || x.email}</h1>
        <Insignia tono={e.tono}>{e.texto}</Insignia>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <Tarjeta etiqueta="Pausas hechas" valor={u.pausasPorUsuaria.get(id) ?? 0} />
            <Tarjeta etiqueta="Última vez en la app" valor={u.ultimaActividad.get(id) ? fecha(u.ultimaActividad.get(id)) : null} />
            <Tarjeta etiqueta="De dónde llegó" valor={NOMBRE_CANAL[canalDe(s?.origen ?? null)]} detalle={s?.origen ?? undefined} />
          </div>

          <Bloque titulo="Su cuenta y su plan">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[
                ["Correo", x.email],
                ["Cuenta creada", fecha(x.creado)],
                ["Último ingreso con su correo", fecha(x.ultimoAcceso)],
                ["Plan", s?.plan ? (s.plan === "anual" ? "Anual" : "Mensual") : grupo === "cortesia" ? "Regalo" : "Gratis"],
                ["Acceso completo hasta", s?.vence && grupo !== "gratis" ? fecha(s.vence) : "—"],
                ["Primer cobro", fecha(s?.primer_cobro)],
                ...(s?.cortesia_nota ? [["Nota del regalo", s.cortesia_nota]] : []),
              ].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[var(--text-secondary)]">{k}</dt>
                  <dd className="truncate font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </Bloque>

          <Bloque titulo="Pagos" bajada="Lo que Hotmart informó de esta cuenta.">
            {pagos.length === 0 ? (
              <p className="text-[var(--text-secondary)]">Sin pagos registrados.</p>
            ) : (
              <ul className="divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] text-sm">
                {pagos.map((t) => (
                  <li key={`${t.transaccion}-${t.tipo}`} className="flex justify-between gap-3 py-2">
                    <span>
                      {t.tipo === "venta" ? "Cobro" : t.tipo === "reembolso" ? "Reembolso" : "Contracargo"} · {fecha(t.ocurrio)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {(t.moneda ?? "USD") === "USD" ? usd(t.monto_minor ?? Math.round((t.monto ?? 0) * 100)) : `${t.monto} ${t.moneda}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>

          <Bloque titulo="Sus últimas pausas">
            {ultimas.length === 0 ? (
              <p className="text-[var(--text-secondary)]">Todavía no ha hecho su primera pausa.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {ultimas.map((p) => (
                  <li key={p.fecha}>
                    <Insignia tono={p.completada ? "bueno" : "neutro"}>
                      {new Date(`${p.fecha}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short" })} · {p.completada ? "completa" : "empezada"}
                    </Insignia>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>
        </div>

        <div>
          <Bloque titulo="Ayudarla" bajada={pagado ? "Su plan pagado lo maneja Hotmart: desde aquí no se cambia para no afectar sus cobros." : undefined}>
            <AccionesClienta
              userId={id}
              esCortesia={grupo === "cortesia"}
              puedeRegalar={!pagado}
              reenviar={reenviarAcceso}
              dar={darCortesia}
              quitar={quitarCortesia}
            />
          </Bloque>
        </div>
      </div>
    </>
  );
}
