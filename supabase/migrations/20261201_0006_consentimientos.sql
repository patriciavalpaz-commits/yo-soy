-- Consentimiento atribuible (47 §5 / 61 Gate 4): se guarda DESPUÉS de verificar la identidad (sesión), con versión del
-- texto, finalidades separadas, momento y origen. Nunca se premarca ni se toma de localStorage.
create table if not exists public.consentimientos (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  version text not null check (char_length(version) <= 20),
  finalidades text[] not null,
  origen text not null check (origen in ('codigo', 'enlace')),
  creado timestamptz not null default now(),
  retirado timestamptz
);
create index if not exists consentimientos_user_idx on public.consentimientos (user_id);
alter table public.consentimientos enable row level security;
revoke all on public.consentimientos from anon, authenticated; -- solo el servidor escribe y lee
