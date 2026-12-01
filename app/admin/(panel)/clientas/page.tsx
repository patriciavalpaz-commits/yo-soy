// CLIENTAS: buscador por correo, filtro por estado, alta manual (correo + nombre) y ficha de cada una.
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { requerirAdmin } from "@/lib/admin/acceso";
import { cargarDatos } from "@/lib/admin/datos";
import { grupoDe, uso, type GrupoEstado } from "@/lib/admin/metricas";
import { agregarClienta } from "@/lib/admin/acciones";
import { Bloque, Encabezado, Insignia } from "@/components/admin/ui";
import { FormAgregarClienta } from "@/components/admin/Formularios";
import { ETIQUETA_GRUPO } from "@/components/admin/etiquetas";

const FILTROS: (GrupoEstado | "todas")[] = ["todas", "pagando", "prueba", "cortesia", "cancelada", "terminada", "gratis"];
const POR_PAGINA = 25;

const fecha = (iso: string | null | undefined) => (iso ? new Date(`${iso.length === 10 ? `${iso}T12:00:00` : iso}`).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "—");

export default async function Clientas({ searchParams }: { searchParams: Promise<{ q?: string; estado?: string; pagina?: string }> }) {
  await requerirAdmin();
  const { q = "", estado = "todas", pagina = "1" } = await searchParams;
  const d = await cargarDatos();
  const u = uso(d);
  const porUsuaria = new Map(d.suscripciones.map((s) => [s.user_id, s]));
  const busqueda = q.trim().toLowerCase().slice(0, 100);
  const filtro = (FILTROS as string[]).includes(estado) ? estado : "todas";

  const filas = d.usuarias
    .map((x) => ({ ...x, s: porUsuaria.get(x.id), grupo: grupoDe(porUsuaria.get(x.id), d.ahora) }))
    .filter((x) => (filtro === "todas" || x.grupo === filtro) && (!busqueda || x.email.toLowerCase().includes(busqueda) || (x.nombre ?? "").toLowerCase().includes(busqueda)))
    .sort((a, b) => b.creado.localeCompare(a.creado));
  const conteo = (g: GrupoEstado | "todas") => (g === "todas" ? d.usuarias.length : d.usuarias.filter((x) => grupoDe(porUsuaria.get(x.id), d.ahora) === g).length);
  const paginas = Math.max(1, Math.ceil(filas.length / POR_PAGINA));
  const actual = Math.min(paginas, Math.max(1, Number(pagina) || 1));
  const visibles = filas.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA);
  const enlace = (cambios: Record<string, string>) => {
    const p = new URLSearchParams({ ...(busqueda ? { q: busqueda } : {}), ...(filtro !== "todas" ? { estado: filtro } : {}), ...cambios });
    return `/admin/clientas${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <Encabezado titulo="Clientas" bajada={`${d.usuarias.length} ${d.usuarias.length === 1 ? "cuenta" : "cuentas"} en total. Busca a alguien, revisa su plan o agrégala a mano.`} />
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <section className="min-w-0 rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
          <form action="/admin/clientas" className="flex gap-2" role="search">
            {filtro !== "todas" && <input type="hidden" name="estado" value={filtro} />}
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Buscar por correo o nombre</span>
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
              <input
                name="q"
                defaultValue={busqueda}
                placeholder="Buscar por correo o nombre"
                className="h-12 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_14%,transparent)] bg-[var(--bg)] pl-12 pr-4 text-base outline-none focus-visible:border-[var(--accent)]"
              />
            </label>
            <button type="submit" className="min-h-12 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 text-sm font-semibold">
              Buscar
            </button>
          </form>

          <nav aria-label="Filtrar por plan" className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {FILTROS.map((f) => (
              <Link
                key={f}
                href={enlace({ estado: f === "todas" ? "" : f, pagina: "" })}
                aria-current={filtro === f ? "true" : undefined}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-4 text-sm font-semibold ${
                  filtro === f ? "bg-[var(--chip-bg)] text-[var(--accent)]" : "bg-[var(--bg)] text-[var(--text-secondary)]"
                }`}
              >
                {f === "todas" ? "Todas" : ETIQUETA_GRUPO[f].texto} <span className="tabular-nums opacity-80">{conteo(f)}</span>
              </Link>
            ))}
          </nav>

          {visibles.length === 0 ? (
            <p className="mt-6 text-[var(--text-secondary)]">{busqueda ? `No hay ninguna cuenta que coincida con «${busqueda}».` : "No hay cuentas con este filtro."}</p>
          ) : (
            <ul className="mt-4 divide-y divide-[color-mix(in_oklab,var(--text-primary)_8%,transparent)]">
              {visibles.map((x) => {
                const e = ETIQUETA_GRUPO[x.grupo];
                return (
                  <li key={x.id}>
                    <Link href={`/admin/clientas/${x.id}`} className="flex min-h-16 items-center gap-3 py-3 hover:bg-[var(--bg)]">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{x.nombre || x.email}</p>
                        <p className="truncate text-sm text-[var(--text-secondary)]">
                          {x.nombre ? `${x.email} · ` : ""}desde {fecha(x.creado)} · última vez {fecha(u.ultimaActividad.get(x.id))} · {u.pausasPorUsuaria.get(x.id) ?? 0} pausas
                        </p>
                      </div>
                      <Insignia tono={e.tono}>{e.texto}</Insignia>
                      <ChevronRight size={18} className="shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {paginas > 1 && (
            <nav aria-label="Páginas" className="mt-4 flex items-center justify-between text-sm">
              {actual > 1 ? <Link href={enlace({ pagina: String(actual - 1) })} className="min-h-11 content-center font-semibold text-[var(--accent)]">← Anteriores</Link> : <span />}
              <span className="text-[var(--text-secondary)]">
                Página {actual} de {paginas}
              </span>
              {actual < paginas ? <Link href={enlace({ pagina: String(actual + 1) })} className="min-h-11 content-center font-semibold text-[var(--accent)]">Siguientes →</Link> : <span />}
            </nav>
          )}
        </section>

        <div>
          <Bloque titulo="Agregar una clienta" bajada="Para regalar acceso o ayudar a alguien que no pudo entrar.">
            <FormAgregarClienta accion={agregarClienta} />
          </Bloque>
        </div>
      </div>
    </>
  );
}
