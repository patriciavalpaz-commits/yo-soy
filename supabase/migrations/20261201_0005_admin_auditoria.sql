-- Registro de cada acción que la dueña hace desde el panel (26/61: admin = identidad + rol + MFA + audit log).
create table if not exists public.admin_acciones (
  id bigint generated always as identity primary key,
  admin_id uuid not null references auth.users (id) on delete cascade,
  accion text not null check (accion in ('agregar_clienta', 'reenviar_acceso', 'dar_cortesia', 'quitar_cortesia', 'editar_costos', 'agregar_costo_fijo', 'borrar_costo_fijo', 'agregar_gasto', 'borrar_gasto')),
  objetivo text check (char_length(objetivo) <= 200),
  detalle jsonb not null default '{}'::jsonb,
  creado timestamptz not null default now()
);
create index if not exists admin_acciones_creado_idx on public.admin_acciones (creado desc);
alter table public.admin_acciones enable row level security;
revoke all on public.admin_acciones from anon, authenticated;
