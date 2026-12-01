-- Sesión 6 · bloqueos de venta (61): aviso antes del primer cobro + encuesta de cancelación (58).

-- (1) Aviso del día 5: marca de envío para no mandar dos veces (la tarea diaria reclama la fila antes de enviar).
alter table public.suscripciones add column if not exists aviso_prueba_enviado timestamptz;
create index if not exists suscripciones_aviso_pendiente_idx
  on public.suscripciones (prueba_termina)
  where estado = 'prueba' and aviso_prueba_enviado is null;

-- (2) Encuesta de 1 pregunta al tocar "Cancelar mi plan". Solo se escribe la propia; nadie la lee desde el navegador
-- (la lee la dueña desde el panel con la clave del servidor).
create table if not exists public.encuestas_cancelacion (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  motivo text not null check (motivo in ('caro', 'no_uso', 'falta', 'otra_app', 'otro')),
  detalle text check (char_length(detalle) <= 500),
  creada timestamptz not null default now()
);
create index if not exists encuestas_cancelacion_user_idx on public.encuestas_cancelacion (user_id);

alter table public.encuestas_cancelacion enable row level security;
revoke all on public.encuestas_cancelacion from anon;
grant insert on public.encuestas_cancelacion to authenticated;

drop policy if exists "encuesta propia" on public.encuestas_cancelacion;
create policy "encuesta propia" on public.encuestas_cancelacion
  for insert to authenticated
  with check (user_id = (select auth.uid()));
