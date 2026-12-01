// INICIO del panel: avisos + "facturaste $X y te quedaron $Y limpios" + lo esencial del mes (21).
import Link from "next/link";
import { ArrowRight, Bot } from "lucide-react";
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { avisos, canales, ganancia, nombreMes, porcentaje, salud, usd, uso, ventas } from "@/lib/admin/metricas";
import { Avisos, Bloque, Encabezado, Tarjeta } from "@/components/admin/ui";
import { BarrasMeses } from "@/components/admin/Graficos";

export default async function Inicio() {
  await requerirAdmin();
  const d = await cargarDatos();
  const v = ventas(d);
  const g = ganancia(d);
  const u = uso(d);
  const c = canales(d, v);
  const s = salud(d);
  const mes = nombreMes(v.mes);

  return (
    <>
      <Encabezado titulo="Tu negocio de un vistazo" bajada={`Números reales de ${mes}, actualizados cada vez que abres esta página.`} />
      <Avisos avisos={avisos(v, g, c, s, d)} />

      <section className="rounded-[var(--radius-card)] p-6 text-[var(--on-accent)] shadow-[var(--shadow-2)] [background:var(--cta-bg)] md:p-8">
        <h2 className="text-sm font-semibold opacity-90">Tu ganancia de {mes}</h2>
        {g.brutoUSD > 0 ? (
          <>
            <p className="mt-2 text-balance text-2xl font-semibold leading-snug [font-family:var(--font-display)] md:text-3xl">
              Facturaste {usd(g.brutoUSD)} y te quedaron <span className="whitespace-nowrap underline decoration-2 underline-offset-4">{usd(g.gananciaUSD)} limpios</span>
            </p>
            <p className="mt-2 text-sm opacity-90">
              {porcentaje(g.margen)} de lo que cobras es tuyo{g.estimado ? " · incluye montos estimados" : ""}.
            </p>
          </>
        ) : (
          <>
            <p className="mt-2 text-2xl font-semibold leading-snug [font-family:var(--font-display)] md:text-3xl">Todavía no hay cobros este mes</p>
            <p className="mt-2 text-sm opacity-90">Cuando Hotmart cobre la primera venta, aquí verás cuánto te queda limpio.</p>
          </>
        )}
        <Link href="/admin/ganancia" className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
          Ver de dónde sale <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tarjeta etiqueta="Clientas pagando" valor={v.pagando} detalle="con su plan al día" />
        <Tarjeta etiqueta="En prueba gratis" valor={v.enPrueba} detalle="podrían pagar al terminar sus 7 días" />
        <Tarjeta etiqueta="Entra cada mes" valor={usd(v.mrrUSD)} detalle="ingreso mensual de quienes pagan hoy (el anual cuenta 1/12)" />
        <Tarjeta etiqueta="Activas esta semana" valor={u.activas7} detalle={`de ${u.cuentas} ${u.cuentas === 1 ? "cuenta" : "cuentas"} en total`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Bloque titulo="Ingresos de los últimos 6 meses" bajada="Lo cobrado menos reembolsos, en dólares.">
            <BarrasMeses datos={v.historico.map((h) => ({ ...h, etiqueta: nombreMes(h.mes, true) }))} />
          </Bloque>
        </div>
        <div className="flex flex-col gap-4">
          <Tarjeta etiqueta="Pausas hechas este mes" valor={u.pausasMes} detalle="la acción principal de tu app" />
          <Tarjeta etiqueta="Costo de inteligencia artificial" valor="$0" detalle="No aplica: tus oraciones ya están escritas, no pagas IA por uso.">
            <Bot size={18} className="mt-2 text-[var(--text-secondary)]" aria-hidden="true" />
          </Tarjeta>
        </div>
      </div>
    </>
  );
}
