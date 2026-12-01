// USO: ¿la app engancha? Activación, regreso D1/D7/D30, pausas por día, camino de venta y recorrido de inicio (36).
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { porcentaje, uso } from "@/lib/admin/metricas";
import { BarrasHorizontales, Bloque, Encabezado, Tarjeta } from "@/components/admin/ui";
import { BarrasDias } from "@/components/admin/Graficos";

const ANIMO: Record<string, string> = { ansiosa: "Ansiosa", cansada: "Cansada", lejos: "Lejos de Dios", "en-paz": "En paz", otra: "Otra cosa" };
const PASO: Record<string, string> = {
  bienvenida: "Bienvenida",
  nombre: "Su nombre",
  animo: "Cómo llega hoy",
  pesos: "Qué le pesa",
  reconocimiento: "Te entiendo (mensaje)",
  experiencia: "Su experiencia con apps",
  respuestaExperiencia: "Respuesta a su experiencia",
  momento: "Su momento del día",
  dias: "Su meta de días",
  fondo: "Fondo de pantalla",
  identidad: "Quién quiere ser",
  preparando: "Preparando su pausa",
};

export default async function Uso() {
  await requerirAdmin();
  const d = await cargarDatos();
  const u = uso(d);
  const visitas = u.embudo[0]?.sesiones ?? 0;

  return (
    <>
      <Encabezado titulo="Uso" bajada="Si tus clientas vuelven a orar con la app: lo que de verdad hace que se queden y renueven." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tarjeta etiqueta="Activas hoy" valor={u.activasHoy} />
        <Tarjeta etiqueta="Activas esta semana" valor={u.activas7} />
        <Tarjeta etiqueta="Activas este mes" valor={u.activas30} />
        <Tarjeta
          etiqueta="Hicieron su primera pausa"
          valor={porcentaje(u.activacion)}
          detalle={u.cuentas > 0 ? `${u.activadas} de ${u.cuentas} cuentas` : undefined}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Bloque titulo="¿Vuelven?" bajada="De las que crearon su cuenta: cuántas regresaron al día siguiente, en su segunda semana y en su segundo mes.">
          <ul className="grid grid-cols-3 gap-3">
            {u.retencion.map((r) => (
              <li key={r.dia} className="rounded-[var(--radius-button)] bg-[var(--bg)] p-4">
                <p className="text-sm font-semibold text-[var(--text-secondary)]">{r.dia}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums [font-family:var(--font-display)]">{r.base < 5 ? "—" : porcentaje(r.tasa)}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{r.base < 5 ? `Muy pocos datos (${r.base})` : `${r.volvieron} de ${r.base}`}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">Se muestra el porcentaje cuando hay al menos 5 cuentas en la medición, para no sacar conclusiones con 1 o 2 personas.</p>
        </Bloque>

        <Bloque titulo="Pausas completadas" bajada={`Últimos 30 días · ${u.pausasPorDia.reduce((s, x) => s + x.pausas, 0)} en total.`}>
          <BarrasDias datos={u.pausasPorDia} />
        </Bloque>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Bloque titulo="Tu camino de venta" bajada="Personas distintas en cada paso, últimos 30 días. El paso donde más se caen es el que conviene mejorar.">
          {!u.hayEventos || visitas === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin datos todavía: se empezó a medir hoy y se llenará con las próximas visitas.</p>
          ) : (
            <BarrasHorizontales
              filas={u.embudo.map((p) => ({ etiqueta: p.paso, valor: p.sesiones, nota: visitas > 0 ? porcentaje(p.sesiones / visitas) ?? undefined : undefined }))}
            />
          )}
        </Bloque>

        <Bloque titulo="Recorrido de inicio, pregunta por pregunta" bajada="Cuántas personas pasaron cada pregunta. Si un número cae mucho, ahí se van.">
          {u.pasosOnboarding.length === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin datos todavía: se llenará en cuanto alguien haga el recorrido.</p>
          ) : (
            <BarrasHorizontales filas={u.pasosOnboarding.map((p) => ({ etiqueta: `${p.numero}. ${PASO[p.paso] ?? p.paso}`, valor: p.sesiones }))} />
          )}
        </Bloque>
      </div>

      <div className="mt-4">
        <Bloque titulo="Cómo llegan a orar" bajada="Lo que eligieron en sus pausas de los últimos 30 días.">
          {u.animos.length === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin pausas en los últimos 30 días.</p>
          ) : (
            <BarrasHorizontales filas={u.animos.map((a) => ({ etiqueta: ANIMO[a.animo] ?? a.animo, valor: a.veces }))} />
          )}
        </Bloque>
      </div>
    </>
  );
}
