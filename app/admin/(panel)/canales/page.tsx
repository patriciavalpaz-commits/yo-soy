// CANALES (21/40): de dónde llegan las clientas, cuánto costó conseguirlas y si cada canal deja ganancia.
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { canales, diaLocal, NOMBRE_CANAL, usd, ventas } from "@/lib/admin/metricas";
import { agregarGasto, borrarGasto } from "@/lib/admin/acciones";
import { Bloque, Encabezado, Insignia, Tarjeta } from "@/components/admin/ui";
import { BorrarFila, FormGasto } from "@/components/admin/Formularios";

export default async function Canales() {
  await requerirAdmin();
  const d = await cargarDatos();
  const v = ventas(d);
  const c = canales(d, v);
  const ratioTexto =
    c.ratio === null
      ? null
      : c.ratio >= 3
        ? `Por cada $1 que inviertes en conseguir una clienta, recuperas $${c.ratio.toFixed(1)}. Está sano (lo ideal es 3 o más).`
        : c.ratio >= 1
          ? `Por cada $1 que inviertes, recuperas $${c.ratio.toFixed(1)}: ganas, pero por debajo del 3 a 1 sano.`
          : `Por cada $1 que inviertes, recuperas solo $${c.ratio.toFixed(1)}: estás perdiendo dinero al conseguir clientas.`;

  return (
    <>
      <Encabezado titulo="Canales" bajada="De dónde llegan tus clientas y si lo que gastas en conseguirlas vuelve con ganancia." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tarjeta etiqueta="Lo que deja una clienta" valor={c.ltvUSD === null ? null : usd(Math.round(c.ltvUSD))} detalle="en toda su vida con la app (estimado)" />
        <Tarjeta etiqueta="Lo que cuesta conseguirla" valor={c.cacGlobalUSD === null ? null : usd(Math.round(c.cacGlobalUSD))} detalle="gasto en anuncios ÷ clientas que pagaron" />
        <Tarjeta
          etiqueta="Recuperas por cada $1"
          valor={c.ratio === null ? null : `$${c.ratio.toFixed(1)}`}
          tono={c.ratio === null ? "normal" : c.ratio >= 3 ? "bueno" : c.ratio < 1 ? "malo" : "normal"}
        />
        <Tarjeta etiqueta="Recuperas lo invertido en" valor={c.paybackMeses === null ? null : `${c.paybackMeses.toFixed(1)} meses`} detalle="lo ideal: menos de 6" />
      </div>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        {ratioTexto ??
          "Estos números aparecen cuando haya clientas pagando, alguna cancelación para medir cuánto duran, y gastos de anuncios anotados abajo."}
      </p>

      <div className="mt-4 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Bloque titulo="Por canal" bajada="Desde ahora cada venta guarda de dónde llegó (enlaces con ?utm_source= o el código de tu afiliada).">
          {c.filas.length === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin clientas con plan todavía.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-[var(--text-secondary)]">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Canal</th>
                    <th className="py-2 pr-3 text-right font-semibold">Clientas</th>
                    <th className="py-2 pr-3 text-right font-semibold">Pagaron</th>
                    <th className="py-2 pr-3 text-right font-semibold">Ventas</th>
                    <th className="py-2 pr-3 text-right font-semibold">Gasto</th>
                    <th className="py-2 text-right font-semibold">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)]">
                  {c.filas.map((f) => (
                    <tr key={f.canal}>
                      <td className="py-3 pr-3 font-semibold">{NOMBRE_CANAL[f.canal] ?? f.canal}</td>
                      <td className="py-3 pr-3 text-right tabular-nums">{f.clientas}</td>
                      <td className="py-3 pr-3 text-right tabular-nums">{f.pagadoras}</td>
                      <td className="py-3 pr-3 text-right tabular-nums">{usd(f.ingresosUSD)}</td>
                      <td className="py-3 pr-3 text-right tabular-nums">{f.gastoUSD > 0 ? usd(f.gastoUSD) : "—"}</td>
                      <td className="py-3 text-right">
                        {f.gastoUSD === 0 ? (
                          <Insignia tono="neutro">sin gasto</Insignia>
                        ) : f.gananciaUSD >= 0 ? (
                          <Insignia tono="bueno">gana {usd(f.gananciaUSD)}</Insignia>
                        ) : (
                          <Insignia tono="malo">pierde {usd(-f.gananciaUSD)}</Insignia>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {c.gastoOtraMoneda > 0 && <p className="mt-3 text-sm text-[var(--warning)]">Hay gastos en otra moneda que no se suman (anótalos en dólares).</p>}
        </Bloque>

        <div className="flex flex-col gap-4">
          <Bloque titulo="Anotar un gasto en anuncios" bajada="Hotmart no sabe cuánto gastas: anótalo aquí para medir cada canal.">
            <FormGasto accion={agregarGasto} hoy={diaLocal(d.ahora)} />
          </Bloque>
          {d.gastos.length > 0 && (
            <Bloque titulo="Gastos anotados">
              <ul className="divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] text-sm">
                {d.gastos.map((g) => (
                  <li key={g.id} className="flex items-center justify-between gap-2 py-2">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {NOMBRE_CANAL[g.canal] ?? g.canal} · {usd(g.monto_minor)}
                      </span>
                      <span className="block truncate text-[var(--text-secondary)]">
                        {g.desde} → {g.hasta}
                        {g.nota ? ` · ${g.nota}` : ""}
                      </span>
                    </span>
                    <BorrarFila accion={borrarGasto} id={g.id} etiqueta="Quitar este gasto" />
                  </li>
                ))}
              </ul>
            </Bloque>
          )}
        </div>
      </div>
    </>
  );
}
