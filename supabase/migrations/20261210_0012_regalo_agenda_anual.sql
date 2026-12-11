-- La Agenda 2027 (agenda-2027-yo-soy-*.pdf) es regalo SOLO del plan anual (incluida su prueba gratis) o de cortesía.
-- Los demás PDF del bucket siguen igual: cualquier plan completo. El servidor (/api/regalos/[id]) revisa lo mismo.
drop policy if exists regalos_lectura_con_plan on storage.objects;

create policy regalos_lectura_con_plan on storage.objects for select to authenticated
using (
  bucket_id = 'regalos'
  and exists (
    select 1 from public.suscripciones s
    where s.user_id = (select auth.uid())
      and s.estado in ('prueba','activa','atrasada','cancelada','cortesia')
      and (s.vence is null or s.vence > now())
      and (
        name not like 'agenda-2027-%'
        or s.plan = 'anual'
        or s.estado = 'cortesia'
      )
  )
);
