-- Oraciones únicas con IA (30): una por clienta, día y ánimo, guardada para no volver a pagarla. Solo el servidor
-- (service_role) lee y escribe: la clienta las recibe por /api/pausa después de verificar su plan.
create table if not exists public.oraciones_ia (
  user_id uuid not null references auth.users (id) on delete cascade,
  fecha date not null,
  animo text not null check (char_length(animo) <= 16),
  oracion text[] not null check (array_length(oracion, 1) between 1 and 4),
  reflexion text not null check (char_length(reflexion) <= 600),
  modelo text not null check (char_length(modelo) <= 64),
  creado timestamptz not null default now(),
  primary key (user_id, fecha, animo)
);
alter table public.oraciones_ia enable row level security;
revoke all on public.oraciones_ia from anon, authenticated;

-- Uso diario de la IA (circuit-breaker de gasto, 30/48): cada llamada se RESERVA antes de hacerse.
create table if not exists public.ia_uso (
  dia date primary key,
  llamadas int not null default 0,
  tokens_entrada bigint not null default 0,
  tokens_salida bigint not null default 0
);
alter table public.ia_uso enable row level security;
revoke all on public.ia_uso from anon, authenticated;

-- Reserva atómica de una llamada: true si hay cupo hoy (tope diario) y en el mes (tope mensual).
create or replace function public.reservar_llamada_ia(p_tope_dia int, p_tope_mes int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoy date := (now() at time zone 'utc')::date;
  v_dia int;
  v_mes int;
begin
  insert into public.ia_uso (dia, llamadas) values (v_hoy, 1)
  on conflict (dia) do update set llamadas = public.ia_uso.llamadas + 1
  returning llamadas into v_dia;
  select coalesce(sum(llamadas), 0) into v_mes from public.ia_uso where dia >= date_trunc('month', v_hoy)::date;
  if v_dia > p_tope_dia or v_mes > p_tope_mes then
    update public.ia_uso set llamadas = llamadas - 1 where dia = v_hoy; -- no cuenta lo que no se hizo
    return false;
  end if;
  return true;
end;
$$;

create or replace function public.anotar_tokens_ia(p_entrada int, p_salida int)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ia_uso
  set tokens_entrada = tokens_entrada + greatest(p_entrada, 0), tokens_salida = tokens_salida + greatest(p_salida, 0)
  where dia = (now() at time zone 'utc')::date;
$$;

revoke all on function public.reservar_llamada_ia(int, int) from public, anon, authenticated;
revoke all on function public.anotar_tokens_ia(int, int) from public, anon, authenticated;
grant execute on function public.reservar_llamada_ia(int, int) to service_role;
grant execute on function public.anotar_tokens_ia(int, int) to service_role;
