-- Fondo de prueba: quien no tiene plan puede descargar UN fondo de pantalla de regalo (con marca discreta).
-- Se registra en el servidor (no en el celular) para que sea uno por cuenta. Solo el servidor (service_role) escribe.
create table if not exists public.fondos_prueba (
  user_id uuid primary key references auth.users (id) on delete cascade,
  usado timestamptz not null default now(),
  versiculo text not null check (char_length(versiculo) <= 40)
);
alter table public.fondos_prueba enable row level security;
-- Sin políticas: nadie con la clave pública lo lee ni lo escribe (lo decide /api/fondos/prueba).
revoke all on public.fondos_prueba from anon, authenticated;
