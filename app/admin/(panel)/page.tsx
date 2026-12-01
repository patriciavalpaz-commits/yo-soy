// INICIO del panel: decisiones, no ruido (21). Avisos urgentes → la ganancia del mes en una frase → UNA acción
// principal → cifras del MES ELEGIDO (en meses pasados no se muestran fotos de "hoy"). Navegación entre meses (13).
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { avisos, canales, claveMes, ganancia, mesValido, mesVecino, nombreMes, primerMes, salud, usd, uso, ventas } from "@/lib/admin/metricas";
import { Avisos, Bloque, BotonEnlace, Encabezado, SelectorMes, Tarjeta } from "@/components/admin/ui";
import { Aparece } from "@/components/admin/Movimiento";
import { BarrasMeses } from "@/components/admin/Graficos";
import { PrimeraVenta } from "@/components/admin/PrimeraVenta";

export default async function Inicio({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  await requerirAdmin();
  const d = await cargarDatos();
  const actual = claveMes(d.ahora);
  const desde = primerMes(d);
  const mes = mesValido((await searchParams).mes, d.ahora, desde);
  const esteMes = mes === actual;
  const v = ventas(d, mes);
  const g = ganancia(d, mes);
  const u = uso(d, mes);
  const c = canales(d, v);
  const s = salud(d);
  const nombre = nombreMes(mes);
  const lista = avisos(v, g, c, s, d);
  const tarea = esteMes ? lista.find((a) => a.nivel === "info") : undefined;
  const nuncaVendio = !d.transacciones.some((t) => t.tipo === "venta");

  return (
    <>
      <Encabezado
        titulo={
          !esteMes
            ? `Así te fue en ${nombre.split(" de ")[0]}`
            : nuncaVendio
              ? tarea
                ? "Casi listo para vender: falta 1 paso"
                : "Todo listo para empezar a vender"
              : g.gananciaUSD > 0
                ? `Vas ${usd(g.gananciaUSD)} limpios este mes`
                : "Tu negocio este mes"
        }
        bajada={
          esteMes && !lista.some((a) => a.nivel !== "info")
            ? "Nada urgente que revisar. Tus números son reales y se actualizan cada vez que abres esta página."
            : "Tus números son reales y se actualizan cada vez que abres esta página."
        }
      />
      <SelectorMes ruta="/admin" mes={mes} etiqueta={nombre} anterior={mes > desde ? mesVecino(mes, -1) : null} siguiente={esteMes ? null : mesVecino(mes, 1)} />
      {esteMes && <Avisos avisos={lista} />}
      <PrimeraVenta hayVentas={!nuncaVendio} />

      <Aparece>
        <section className="relative z-10 overflow-hidden rounded-[var(--radius-card)] p-6 text-[var(--on-accent)] shadow-[var(--shadow-2)] [background:var(--cta-bg)] md:p-8">
          {/* Dispositivo de la ficha: el amanecer que sube detrás (mismo sol de la pantalla de bloqueo de la app). */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24" style={{ background: "linear-gradient(0deg, color-mix(in oklab, var(--sunset-3) 45%, transparent), transparent)" }} />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-6 size-28 rounded-full"
            style={{ background: "radial-gradient(circle, var(--sun-glow) 0%, var(--sunset-1) 45%, color-mix(in oklab, var(--sunset-1) 0%, transparent) 70%)", opacity: 0.85 }}
          />
          <h2 className="relative z-10 text-sm font-semibold opacity-90">Tu ganancia del mes</h2>
          {g.brutoUSD > 0 ? (
            <>
              <p className="relative z-10 mt-2 text-balance text-2xl font-semibold leading-snug [font-family:var(--font-display)]">
                Facturaste {usd(g.brutoUSD)} y te quedaron <span className="whitespace-nowrap underline decoration-2 underline-offset-4">{usd(g.gananciaUSD)} limpios</span>
              </p>
              <p className="relative z-10 mt-2 text-sm opacity-90">
                De cada $1 que cobras, te quedan {usd(Math.round((g.margen ?? 0) * 100))}
                {g.estimado ? " (incluye montos estimados)" : ""}.
              </p>
            </>
          ) : nuncaVendio ? (
            <>
              <p className="relative z-10 mt-2 text-balance text-2xl font-semibold leading-snug [font-family:var(--font-display)]">Tus ventas todavía están apagadas</p>
              <p className="relative z-10 mt-2 text-sm opacity-90">Cuando las enciendas en Hotmart, aquí verás cada mes cuánto facturaste y cuánto te quedó limpio.</p>
            </>
          ) : (
            <>
              <p className="relative z-10 mt-2 text-2xl font-semibold leading-snug [font-family:var(--font-display)]">Sin cobros en {nombre}</p>
              <p className="relative z-10 mt-2 text-sm opacity-90">Ese mes Hotmart no registró ventas cobradas.</p>
            </>
          )}
          <div className="relative z-10 mt-5">
            {tarea ? (
              <BotonEnlace href={tarea.enlace} claro>
                Anotar impuestos y gastos
              </BotonEnlace>
            ) : (
              <BotonEnlace href={`/admin/ganancia${esteMes ? "" : `?mes=${mes}`}`} claro>
                Ver de dónde sale
              </BotonEnlace>
            )}
          </div>
          {tarea && <p className="relative z-10 mt-3 text-sm opacity-90">Es una sola vez: así tu ganancia muestra lo que de verdad te queda.</p>}
        </section>
      </Aparece>

      {esteMes ? (
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {/* Con 0 ventas, las cifras de cobro no se muestran: el héroe ya lo dice (sin ruido de ceros). */}
          {!nuncaVendio && <Tarjeta i={1} etiqueta="Clientas pagando" numero={v.pagando} detalle="hoy, con su plan al día" />}
          {!nuncaVendio && <Tarjeta i={2} etiqueta="Te entra cada mes" numero={v.mrrUSD} formato="usd" detalle="lo que suman cada mes los planes activos" />}
          <Tarjeta i={3} etiqueta="Activas este mes" numero={u.activasMes} detalle="abrieron la app" />
          <Tarjeta i={4} etiqueta="Cuentas nuevas este mes" numero={u.cuentasNuevasMes} detalle="personas que crearon su cuenta" />
          {nuncaVendio && (
            <Tarjeta
              i={5}
              etiqueta="Hicieron su primera pausa"
              numero={u.activacion}
              formato="pct"
              detalle={u.cuentas > 0 ? `${u.activadas} de ${u.cuentas} ya ${u.activadas === 1 ? "probó" : "probaron"} una pausa` : undefined}
            />
          )}
          <Tarjeta
            i={6}
            etiqueta="Pausas este mes"
            numero={u.pausasMes}
            detalle={u.pausasMes > 0 && u.activasMes > 0 ? `${(u.pausasMes / u.activasMes).toFixed(1)} por ${nuncaVendio ? "persona" : "clienta"} activa` : "pausas de 3 minutos completadas"}
          />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Tarjeta i={1} etiqueta={`Cobros en ${nombreMes(mes, true)}`} numero={v.comprasMes} detalle="ventas cobradas por Hotmart" />
          <Tarjeta i={2} etiqueta="Cuentas nuevas" numero={u.cuentasNuevasMes} detalle="personas que crearon su cuenta" />
          <Tarjeta i={3} etiqueta={nuncaVendio ? "Personas activas" : "Clientas activas"} numero={u.activasMes} detalle="abrieron la app" />
          <Tarjeta
            i={4}
            etiqueta="Pausas completadas"
            numero={u.pausasMes}
            detalle={u.pausasMes > 0 && u.activasMes > 0 ? `${(u.pausasMes / u.activasMes).toFixed(1)} por ${nuncaVendio ? "persona" : "clienta"} activa` : "pausas de 3 minutos"}
          />
        </div>
      )}

      {!nuncaVendio && (
        <Aparece i={7} className="mt-4">
          <Bloque titulo="Ingresos de los últimos 6 meses" bajada="Lo cobrado menos reembolsos, en dólares.">
            <BarrasMeses datos={v.historico.map((h) => ({ ...h, etiqueta: nombreMes(h.mes, true) }))} />
          </Bloque>
        </Aparece>
      )}
    </>
  );
}
