-- Versículos guardados y preferencias de lectura en la cuenta (se conservan al cambiar de celular).
create table if not exists public.favoritos (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null check (char_length(id) <= 32),
  codigo text not null check (char_length(codigo) <= 8),
  capitulo int not null check (capitulo between 1 and 200),
  versiculo int not null check (versiculo between 1 and 200),
  cita text not null check (char_length(cita) <= 64),
  texto text not null check (char_length(texto) <= 1200),
  guardado timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.favoritos enable row level security;
create policy "favoritos_select_propios" on public.favoritos for select to authenticated using ((select auth.uid()) = user_id);
create policy "favoritos_insert_propios" on public.favoritos for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "favoritos_update_propios" on public.favoritos for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "favoritos_delete_propios" on public.favoritos for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.perfiles add column if not exists lectura_tamano text check (lectura_tamano in ('normal', 'grande', 'muy-grande'));
alter table public.perfiles add column if not exists lectura_modo text check (lectura_modo in ('claro', 'sepia', 'noche'));
