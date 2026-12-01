// GANANCIA REAL (21/40): lo cobrado menos todo lo que cuesta. Lo que no es dato de Hotmart se rotula "estimado".
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { ganancia, nombreMes, claveMes, mesValido, mesVecino, primerMes, porcentaje, usd } from "@/lib/admin/metricas";
import { Bloque, Encabezado, Insignia, SelectorMes } from "@/components/admin/ui";
import { BorrarFila, FormCostoFijo, FormCostos } from "@/components/admin/Formularios";
import { agregarCostoFijo, borrarCostoFijo, guardarCostos } from "@/lib/admin/acciones";

function Linea({ texto, monto, nota, signo = "−", fuerte = false }: { texto: string; monto: number; nota?: React.ReactNode; signo?: string; fuerte?: boolean }) {
  return (
    <li className={`flex items-baseline justify-between gap-4 py-3 ${fuerte ? "text-lg font-semibold" : "text-base"}`}>
      <span className="min-w-0">
        {texto}
        {nota && <span className="ml-2 align-middle">{nota}</span>}
      </span>
      <span className="shrink-0 tabular-nums">
        {monto === 0 ? "" : signo}
        {usd(Math.abs(monto))}
      </span>
    </li>
  );
}

export default async function GananciaReal({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  await requerirAdmin();
  const d = await cargarDatos();
  const desde = primerMes(d);
  const elegido = mesValido((await searchParams).mes, d.ahora, desde);
  const g = ganancia(d, elegido);
  const mes = nombreMes(elegido);
  const cfg = d.costos;

  return (
    <>
      <Encabezado titulo="Ganancia real" bajada={`Lo que te queda limpio de ${mes}, después de pagar todo.`} />
      <SelectorMes ruta="/admin/ganancia" mes={elegido} etiqueta={mes} anterior={elegido > desde ? mesVecino(elegido, -1) : null} siguiente={elegido === claveMes(d.ahora) ? null : mesVecino(elegido, 1)} />

      <section className="rounded-[var(--radius-card)] bg-[var(--surface)] p-6 shadow-[var(--shadow-2)] md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Te quedaron limpios</h2>
          {g.estimado ? <Insignia tono="medio">Incluye montos estimados</Insignia> : g.brutoUSD > 0 ? <Insignia tono="bueno">Con comisiones reales de Hotmart</Insignia> : null}
        </div>
        <p className={`mt-2 text-5xl font-semibold tabular-nums [font-family:var(--font-display)] ${g.gananciaUSD < 0 ? "text-[var(--error)]" : g.gananciaUSD > 0 ? "text-[var(--success)]" : ""}`}>
          {usd(g.gananciaUSD)}
        </p>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          {g.brutoUSD > 0
            ? `De cada $1 que cobras, te quedan ${porcentaje(g.margen)} (${usd(Math.round((g.margen ?? 0) * 100))}).`
            : "Todavía no hay cobros este mes. Tus gastos fijos ya cuentan, por eso puede salir en negativo."}
        </p>

        <ul className="mt-6 divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)]">
          <Linea texto="Cobrado por Hotmart" monto={g.brutoUSD} signo="" />
          <Linea texto="Reembolsos" monto={g.reembolsosUSD} />
          <Linea texto="Comisión de Hotmart" monto={g.hotmartUSD} nota={g.hotmartEstimado ? <Insignia tono="medio">estimada</Insignia> : undefined} />
          <Linea
            texto="Comisión de afiliadas"
            monto={g.afiliadosUSD}
            nota={g.afiliadosSinDato > 0 ? <Insignia tono="medio">{g.afiliadosSinDato} sin dato</Insignia> : undefined}
          />
          <Linea texto={`Impuestos (${g.impuestosPct}%)`} monto={g.impuestosUSD} nota={g.impuestosPct === 0 ? <Insignia tono="neutro">anótalos abajo</Insignia> : undefined} />
          <Linea texto="Gastos fijos del mes" monto={g.fijosUSD} />
          <Linea texto="Inteligencia artificial" monto={0} nota={<Insignia tono="neutro">no aplica</Insignia>} />
          <Linea texto="Te quedan limpios" monto={g.gananciaUSD} signo={g.gananciaUSD < 0 ? "−" : ""} fuerte />
        </ul>
        {g.netoSegunHotmartUSD !== null && (
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Para comparar: Hotmart dice que tu parte de las ventas del mes es {usd(g.netoSegunHotmartUSD)} (antes de impuestos y gastos fijos).
          </p>
        )}
        {g.fijosEnOtraMoneda > 0 && (
          <p className="mt-2 text-sm text-[var(--warning)]">
            Tienes {g.fijosEnOtraMoneda} {g.fijosEnOtraMoneda === 1 ? "gasto fijo" : "gastos fijos"} en otra moneda que no se resta aquí (no se mezclan monedas). Anótalo en dólares.
          </p>
        )}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Bloque titulo="Impuestos y tarifa de Hotmart" bajada="La tarifa estimada solo se usa si Hotmart no informa la comisión real de una venta.">
          <FormCostos
            accion={guardarCostos}
            impuestos={Number(cfg?.impuestos_pct ?? 0)}
            hotmartPct={Number(cfg?.hotmart_pct_estimado ?? 9.9)}
            hotmartFija={(cfg?.hotmart_fija_minor_estimada ?? 50) / 100}
          />
        </Bloque>

        <Bloque titulo="Gastos fijos" bajada="Lo que pagas aunque no vendas: dominio, servicios, herramientas.">
          {d.costosFijos.length === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin gastos fijos anotados. Hoy usas planes gratis de servidor, base de datos y correos; anota el dominio y lo que pagues.</p>
          ) : (
            <ul className="divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)]">
              {d.costosFijos.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate">
                    {c.concepto}{" "}
                    <span className="text-[var(--text-secondary)]">
                      · {(c.monto_minor / 100).toLocaleString("en-US", { style: "currency", currency: c.moneda })} {c.periodicidad === "anual" ? "al año" : "al mes"}
                    </span>
                  </span>
                  <BorrarFila accion={borrarCostoFijo} id={c.id} etiqueta={`Quitar ${c.concepto}`} />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 border-t border-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] pt-4">
            <FormCostoFijo accion={agregarCostoFijo} />
          </div>
        </Bloque>
      </div>
    </>
  );
}
