-- Límite de pedidos por persona anónima (27 · abuso): la muestra gratis de la pausa no puede descargarse en masa.
-- La clave es un hash (nunca la IP en claro). Solo el servidor (service_role) la usa.
create table if not exists public.limites_api (
  clave text not null check (char_length(clave) <= 80),
  ventana timestamptz not null,
  conteo int not null default 0,
  primary key (clave, ventana)
);
create index if not exists limites_api_ventana_idx on public.limites_api (ventana);
alter table public.limites_api enable row level security;
-- Sin políticas: nadie con la clave pública la lee ni la escribe.
revoke all on public.limites_api from anon, authenticated;

create or replace function public.contar_pedido(p_clave text, p_limite int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ventana timestamptz := date_trunc('hour', now());
  v_conteo int;
begin
  insert into public.limites_api (clave, ventana, conteo) values (p_clave, v_ventana, 1)
  on conflict (clave, ventana) do update set conteo = public.limites_api.conteo + 1
  returning conteo into v_conteo;
  -- Limpieza perezosa: de vez en cuando borra ventanas de hace más de un día.
  if random() < 0.01 then
    delete from public.limites_api where ventana < now() - interval '1 day';
  end if;
  return v_conteo <= p_limite;
end;
$$;
revoke all on function public.contar_pedido(text, int) from public, anon, authenticated;
grant execute on function public.contar_pedido(text, int) to service_role;
