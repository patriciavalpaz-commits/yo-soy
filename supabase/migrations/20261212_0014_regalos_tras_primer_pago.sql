-- 0014: los PDF de regalo se abren con el PRIMER PAGO (decisión de la dueña 2026-12-12, crítica de expertos #6).
-- Durante la prueba gratis se ven con candado. Cortesía los recibe siempre. La Agenda 2027 sigue siendo solo del anual.
-- El servidor (/api/regalos/[id]) revisa lo mismo con regalosAbiertos() de lib/regalos.ts.
drop policy if exists regalos_lectura_con_plan on storage.objects;

create policy regalos_lectura_con_plan on storage.objects for select to authenticated
using (
  bucket_id = 'regalos'
  and exists (
    select 1 from public.suscripciones s
    where s.user_id = (select auth.uid())
      and (s.vence is null or s.vence > now())
      and (
        s.estado = 'cortesia'
        or (s.estado in ('activa','atrasada','cancelada') and s.primer_cobro is not null)
      )
      and (
        name not ilike 'agenda-2027-%'
        or s.plan = 'anual'
        or s.estado = 'cortesia'
      )
  )
);
