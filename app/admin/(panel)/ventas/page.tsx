// VENTAS: cobros, compras, reembolsos, cancelaciones separadas (decidieron irse vs pago fallido) y prueba → pago.
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { claveMes, mesValido, mesVecino, primerMes, nombreMes, porcentaje, usd, ventas } from "@/lib/admin/metricas";
import { BarrasHorizontales, Bloque, Encabezado, SelectorMes, Tarjeta } from "@/components/admin/ui";
import { BarrasMeses } from "@/components/admin/Graficos";

const MOTIVO: Record<string, string> = {
  no_uso: "No le da el tiempo para usarla",
  caro: "Le resulta cara",
  falta: "Le falta algo que necesita",
  otra_app: "Encontró otra forma de orar",
  otro: "Otro motivo",
};

export default async function Ventas({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  await requerirAdmin();
  const d = await cargarDatos();
  const desde = primerMes(d);
  const elegido = mesValido((await searchParams).mes, d.ahora, desde);
  const v = ventas(d, elegido);
  const mes = nombreMes(v.mes);
  const bajas = v.bajasVoluntariasMes + v.bajasInvoluntariasMes;

  return (
    <>
      <Encabezado titulo="Ventas" bajada={`Lo que cobraste y quién se quedó o se fue en ${mes}.`} />
      <SelectorMes ruta="/admin/ventas" mes={elegido} etiqueta={mes} anterior={elegido > desde ? mesVecino(elegido, -1) : null} siguiente={elegido === claveMes(d.ahora) ? null : mesVecino(elegido, 1)} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tarjeta etiqueta="Cobrado este mes" valor={usd(v.brutoMesUSD)} detalle={`${v.comprasMes} ${v.comprasMes === 1 ? "cobro" : "cobros"} de Hotmart`} destacada />
        <Tarjeta
          etiqueta="Reembolsos"
          valor={usd(v.reembolsosMesUSD)}
          tono={v.reembolsosMes > 0 ? "malo" : "normal"}
          detalle={v.reembolsosMes === 0 ? "nadie pidió su dinero de vuelta" : `${v.reembolsosMes} ${v.reembolsosMes === 1 ? "devolución" : "devoluciones"}`}
        />
        <Tarjeta etiqueta="Entra cada mes" valor={usd(v.mrrUSD)} detalle="de las clientas que pagan hoy (el anual cuenta 1/12)" />
        <Tarjeta
          etiqueta="De la prueba gratis al pago"
          valor={porcentaje(v.pruebaAPago)}
          detalle={v.pruebasTerminadas > 0 ? `${v.pruebasQuePagaron} de ${v.pruebasTerminadas} pruebas terminadas pagaron` : "Aún no termina ninguna prueba gratis"}
        />
      </div>

      {v.otrasMonedas.length > 0 && (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          También cobraste en otras monedas (no se suman a los dólares):{" "}
          {v.otrasMonedas.map((o) => `${(o.brutoMinor / 100).toLocaleString("es")} ${o.moneda} (${o.compras})`).join(" · ")}.
        </p>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Bloque titulo="Cancelaciones de este mes" bajada="Se arreglan distinto: unas con mejor producto, otras cobrando bien.">
          {bajas === 0 ? (
            <p className="text-base">Nadie se fue este mes.</p>
          ) : (
            <BarrasHorizontales
              filas={[
                { etiqueta: "Decidieron irse", valor: v.bajasVoluntariasMes },
                { etiqueta: "Se fueron porque su pago falló", valor: v.bajasInvoluntariasMes },
              ]}
            />
          )}
          <p className="mt-4 text-sm text-[var(--text-secondary)]">
            {v.churnMes === null
              ? "Todavía no hay clientas pagando para calcular cuántas se van."
              : `Se fue el ${porcentaje(v.churnMes, 1)} de tus clientas este mes.`}
          </p>
        </Bloque>

        <Bloque titulo="Tus clientas hoy" bajada="Cómo está el plan de cada cuenta.">
          <BarrasHorizontales
            filas={[
              { etiqueta: "Pagando", valor: v.pagando },
              { etiqueta: "En prueba gratis", valor: v.enPrueba },
              { etiqueta: "Con regalo de acceso", valor: v.cortesia },
              { etiqueta: "Cancelaron (aún con acceso pagado)", valor: v.canceladasConAcceso },
              { etiqueta: "Plan terminado", valor: v.terminadas },
            ]}
          />
        </Bloque>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Bloque titulo="Por qué se van" bajada="Lo que respondieron al tocar «Cancelar mi plan».">
          {v.motivos.length === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin respuestas todavía.</p>
          ) : (
            <BarrasHorizontales filas={v.motivos.map((m) => ({ etiqueta: MOTIVO[m.motivo] ?? m.motivo, valor: m.veces }))} />
          )}
        </Bloque>
        <Bloque titulo="Ingresos de los últimos 6 meses" bajada="Lo cobrado menos reembolsos, en dólares.">
          <BarrasMeses datos={v.historico.map((h) => ({ ...h, etiqueta: nombreMes(h.mes, true) }))} />
        </Bloque>
      </div>
    </>
  );
}
