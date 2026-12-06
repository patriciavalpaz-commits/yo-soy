-- Regalos en PDF (cuaderno + 3): bucket PRIVADO. Solo quien tiene el plan completo puede leerlos (mismos estados que
-- lib/pausa/acceso.ts); la app da enlaces firmados de 2 minutos desde /api/regalos/[id]. Los PDF se suben a mano desde
-- el panel de Supabase (no viven en el repo, que es público). Aplicada en producción el 2026-12-06 (regalos_bucket_privado).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('regalos', 'regalos', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy regalos_lectura_con_plan on storage.objects for select to authenticated
using (
  bucket_id = 'regalos'
  and exists (
    select 1 from public.suscripciones s
    where s.user_id = (select auth.uid())
      and s.estado in ('prueba','activa','atrasada','cancelada','cortesia')
      and (s.vence is null or s.vence > now())
  )
);
