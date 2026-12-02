// SALUD (21): si los avisos de pago de Hotmart llegan bien y qué errores vivieron las clientas, en simple.
import Link from "next/link";
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { salud } from "@/lib/admin/metricas";
import { BarrasHorizontales, Bloque, Encabezado, Insignia, Tarjeta } from "@/components/admin/ui";

const RESULTADO: Record<string, string> = {
  aplicado: "Procesados bien",
  duplicado: "Repetidos (ignorados, es normal)",
  ignorado: "Avisos que no cambian nada",
  ajeno: "De otro producto (ignorados)",
  ilegal: "Bloqueados por seguridad",
  no_autorizado: "Rechazados por no traer la clave de Hotmart",
  error: "Fallaron",
};
const hora = (iso: string) => new Date(iso).toLocaleString("es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" });

export default async function Salud() {
  await requerirAdmin();
  const d = await cargarDatos();
  const s = salud(d);
  const pagosBien = s.fallas24 === 0;

  return (
    <>
      <Encabezado titulo="Salud de la app" bajada="Si los pagos llegan bien y si alguien está chocando con errores." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tarjeta
          etiqueta="Avisos de pago de Hotmart"
          valor={pagosBien ? "Funcionando" : "Con fallas"}
          tono={pagosBien ? "bueno" : "malo"}
          detalle={s.ultimoAviso ? `Último aviso: ${hora(s.ultimoAviso)}` : "Sin avisos en 30 días (normal si no hubo ventas)"}
          destacada
        />
        <Tarjeta
          etiqueta="Fallas de pago (7 días)"
          valor={s.fallas7}
          tono={s.fallas7 > 0 ? "malo" : "normal"}
          detalle={s.sinClave7 > 0 ? `+ ${s.sinClave7} ${s.sinClave7 === 1 ? "llamada rechazada" : "llamadas rechazadas"} sin la clave (no son pagos)` : undefined}
        />
        <Tarjeta etiqueta="Errores hoy" valor={s.errores24} tono={s.errores24 > 0 ? "malo" : "normal"} detalle={`${s.sesionesConError24} ${s.sesionesConError24 === 1 ? "persona" : "personas"}`} />
        <Tarjeta etiqueta="Avisos antes del cobro enviados" valor={s.avisosPruebaEnviados} detalle="correos del día 5 de la prueba gratis" />
      </div>

      <div className="mt-4">
        <Bloque titulo="Hotmart y tu app coinciden" bajada="Revisa a diario que ningún aviso de pago se haya perdido.">
          {s.diferencias.length === 0 ? (
            <p className="flex items-center gap-2">
              <Insignia tono="bueno">Todo coincide</Insignia> Ninguna clienta tiene un plan que no cuadre con Hotmart.
            </p>
          ) : (
            <ul className="divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] text-sm">
              {s.diferencias.map((x) => {
                const u = d.usuarias.find((y) => y.id === x.userId);
                return (
                  <li key={x.userId + x.problema} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="min-w-0">
                      <span className="block font-semibold">{u?.email ?? "Cuenta eliminada"}</span>
                      <span className="block text-[var(--text-secondary)]">{x.problema} · desde {hora(x.desde)}</span>
                    </span>
                    <Link href={`/admin/clientas/${x.userId}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent)]">
                      Ver su ficha
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Bloque>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Bloque titulo="Avisos de Hotmart, últimos 7 días" bajada={`${s.avisos7} en total.`}>
          {s.porResultado.length === 0 ? (
            <p className="text-[var(--text-secondary)]">Sin avisos esta semana.</p>
          ) : (
            <BarrasHorizontales filas={s.porResultado.map((r) => ({ etiqueta: RESULTADO[r.resultado] ?? r.resultado, valor: r.veces }))} />
          )}
        </Bloque>

        <Bloque titulo="Errores más repetidos (7 días)" bajada="Ordenados por cuántas personas los vivieron. El primero es el que más urge arreglar.">
          {s.errores.length === 0 ? (
            <p className="flex items-center gap-2">
              <Insignia tono="bueno">Sin errores</Insignia> Nadie chocó con un error esta semana.
            </p>
          ) : (
            <ul className="divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] text-sm">
              {s.errores.slice(0, 10).map((e) => (
                <li key={e.mensaje} className="py-3">
                  <p className="font-semibold">{e.mensaje}</p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    {e.sesiones} {e.sesiones === 1 ? "persona" : "personas"} · {e.veces} {e.veces === 1 ? "vez" : "veces"} · último: {hora(e.ultima)}
                    {e.ruta ? ` · en ${e.ruta}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-[var(--text-secondary)]">Para el detalle técnico se puede conectar Sentry más adelante (hoy no está conectado).</p>
        </Bloque>
      </div>
    </>
  );
}
