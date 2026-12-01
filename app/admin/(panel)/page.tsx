// INICIO del panel: decisiones, no ruido (21). Avisos urgentes → la ganancia del mes en una frase → UNA acción
// principal (la tarea que más mueve tu número hoy) → 4 cifras clave. Navegación entre meses (regla 13).
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { avisos, canales, claveMes, ganancia, mesValido, mesVecino, nombreMes, salud, usd, uso, ventas } from "@/lib/admin/metricas";
import { Avisos, Bloque, BotonEnlace, Encabezado, SelectorMes, Tarjeta } from "@/components/admin/ui";
import { Aparece } from "@/components/admin/Movimiento";
import { BarrasMeses } from "@/components/admin/Graficos";

export default async function Inicio({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  await requerirAdmin();
  const d = await cargarDatos();
  const actual = claveMes(d.ahora);
  const mes = mesValido((await searchParams).mes, d.ahora);
  const v = ventas(d, mes);
  const g = ganancia(d, mes);
  const u = uso(d);
  const c = canales(d, v);
  const s = salud(d);
  const nombre = nombreMes(mes);
  const lista = avisos(v, g, c, s, d);
  const tarea = lista.find((a) => a.nivel === "info");
  const nuncaVendio = d.transacciones.length === 0;
  const esteMes = mes === actual;

  return (
    <>
      <Encabezado titulo="Tu negocio de un vistazo" bajada="Tus números reales: se actualizan cada vez que abres esta página." />
      <SelectorMes ruta="/admin" mes={mes} etiqueta={nombre} anterior={mesVecino(mes, -1)} siguiente={esteMes ? null : mesVecino(mes, 1)} />
      <Avisos avisos={lista} />

      <Aparece>
        <section className="rounded-[var(--radius-card)] p-6 text-[var(--on-accent)] shadow-[var(--shadow-2)] [background:var(--cta-bg)] md:p-8">
          <h2 className="text-sm font-semibold opacity-90">Tu ganancia de {nombre}</h2>
          {g.brutoUSD > 0 ? (
            <>
              <p className="mt-2 text-balance text-2xl font-semibold leading-snug [font-family:var(--font-display)] md:text-3xl">
                Facturaste {usd(g.brutoUSD)} y te quedaron <span className="whitespace-nowrap underline decoration-2 underline-offset-4">{usd(g.gananciaUSD)} limpios</span>
              </p>
              <p className="mt-2 text-sm opacity-90">
                De cada $1 que cobras, te quedan {usd(Math.round((g.margen ?? 0) * 100))}
                {g.estimado ? " (incluye montos estimados)" : ""}.
              </p>
            </>
          ) : nuncaVendio ? (
            <>
              <p className="mt-2 text-balance text-2xl font-semibold leading-snug [font-family:var(--font-display)] md:text-3xl">Tus ventas todavía están apagadas</p>
              <p className="mt-2 text-sm opacity-90">Cuando las enciendas en Hotmart, aquí verás cada mes cuánto facturaste y cuánto te quedó limpio.</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-semibold leading-snug [font-family:var(--font-display)] md:text-3xl">Sin cobros en {nombre}</p>
              <p className="mt-2 text-sm opacity-90">Ese mes Hotmart no registró ventas cobradas.</p>
            </>
          )}
          <div className="mt-5">
            {tarea ? (
              <BotonEnlace href={tarea.enlace} claro>
                Anota tus impuestos y gastos fijos
              </BotonEnlace>
            ) : (
              <BotonEnlace href={`/admin/ganancia${esteMes ? "" : `?mes=${mes}`}`} claro>
                Ver de dónde sale tu ganancia
              </BotonEnlace>
            )}
          </div>
          {tarea && <p className="mt-3 text-sm opacity-90">Es una sola vez: así tu ganancia muestra lo que de verdad te queda.</p>}
        </section>
      </Aparece>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tarjeta i={1} etiqueta="Clientas pagando" numero={v.pagando} detalle="con su plan al día" />
        <Tarjeta i={2} etiqueta="En prueba gratis" numero={v.enPrueba} detalle="pueden pagar al terminar sus 7 días" />
        <Tarjeta i={3} etiqueta="Te entra cada mes" numero={v.mrrUSD} formato="usd" detalle="promedio de lo que pagan hoy tus clientas" />
        <Tarjeta i={4} etiqueta="Activas esta semana" numero={u.activas7} detalle={`de ${u.cuentas} ${u.cuentas === 1 ? "cuenta" : "cuentas"}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {!nuncaVendio && (
          <Aparece i={5} className="lg:col-span-2">
            <Bloque titulo="Ingresos de los últimos 6 meses" bajada="Lo cobrado menos reembolsos, en dólares.">
              <BarrasMeses datos={v.historico.map((h) => ({ ...h, etiqueta: nombreMes(h.mes, true) }))} />
            </Bloque>
          </Aparece>
        )}
        <Tarjeta i={6} etiqueta="Pausas hechas este mes" numero={u.pausasMes} detalle="pausas de 3 minutos que completaron tus clientas" />
      </div>
    </>
  );
}
