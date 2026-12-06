# Yo Soy — tu pausa diaria de 3 minutos con Dios

App web (Next.js App Router) que se vende por Hotmart. Producción: https://yosoycondios.com

## Arranque desde cero (clean-room)

1. `npm ci`
2. Copia `.env.example` a `.env.local` y pon los valores (nunca en el chat ni en Git).
3. Base de datos: crea un proyecto de Supabase vacío y aplica, en orden, todos los archivos de
   `supabase/migrations/` (`supabase db push` o el editor SQL). Incluyen tablas, RLS, funciones y el bucket privado `regalos`.
   Después sube a mano los 4 PDF de regalo al bucket `regalos` (no viven en el repo, que es público).
4. `npm run dev -- --port 3100`

## Revisiones (las mismas que corre GitHub Actions en cada cambio)

| Comando | Qué revisa |
|---|---|
| `npm run lint` | estilo y errores comunes |
| `npm run typecheck` | tipos y rutas |
| `npm test` | lógica de dinero, acceso, webhook, IA y racha (Vitest, base simulada) |
| `npm run build` | que la app compile para producción |
| `npm run e2e` | recorrido de punta a punta en celular y escritorio, solo lectura (Playwright) |
| `E2E_BASE_URL=https://yosoycondios.com npm run e2e` | lo mismo contra la app publicada |

## Publicación

GitHub `main` → Vercel (proyecto `yo-soy`) publica solo. `GET /api/version` dice qué commit está en producción.
Preview no tiene Supabase a propósito: las vistas previas nunca tocan datos reales.
Para volver atrás: `git revert <commit>` y `git push` (probado el 2026-12-06), o "Promote" de un deploy anterior en Vercel.

## Dónde está cada cosa

- `app/` pantallas y rutas (`app/api/webhooks/hotmart` crea y quita accesos; `app/api/regalos` da los PDF).
- `lib/pausa/acceso.ts` decide en el servidor quién tiene el plan completo.
- `lib/pausa/ia.ts` oración del día con Claude (topes de costo e interruptor `IA_ORACIONES`).
- `docs/release/` (fuera de esta carpeta, en el proyecto) guarda la certificación de lanzamiento.
