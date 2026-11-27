-- Yo Soy — pagos por Hotmart (18 §SEGURIDAD DEL WEBHOOK): idempotencia, log de intentos, ledger económico y
-- una RPC atómica que aplica la máquina de estados de la suscripción. Solo el servidor (clave secreta) la usa.

alter table public.suscripciones drop constraint if exists suscripciones_estado_check;
alter table public.suscripciones add constraint suscripciones_estado_check
  check (estado in ('gratis', 'prueba', 'activa', 'atrasada', 'cancelada', 'vencida', 'reembolsada', 'contracargo'));
alter table public.suscripciones add column if not exists hotmart_suscriptor text;
alter table public.suscripciones add column if not exists prueba_termina timestamptz;
alter table public.suscripciones add column if not exists primer_cobro timestamptz;

-- (3) Idempotencia: Hotmart reenvía eventos; el segundo insert del mismo id es la señal de "ya procesado".
create table public.eventos_procesados (
  evento_id text primary key,
  tipo text not null,
  payload_hash text,
  procesado timestamptz not null default now()
);

-- Log de TODO intento (éxitos y fallos) para el panel y la alerta "sin webhooks hace N horas".
create table public.webhook_log (
  id bigserial primary key,
  evento_id text,
  tipo text,
  resultado text not null check (resultado in ('aplicado', 'duplicado', 'ilegal', 'no_autorizado', 'ajeno', 'ignorado', 'error')),
  recibido timestamptz not null default now()
);
create index webhook_log_recibido_idx on public.webhook_log (recibido desc);

-- (3B) Ledger económico: una venta/reembolso cuenta una sola vez aunque lleguen APPROVED y COMPLETE.
create table public.transacciones (
  transaccion text not null,
  tipo text not null check (tipo in ('venta', 'reembolso', 'contracargo')),
  user_id uuid references auth.users (id) on delete set null,
  producto text not null,
  oferta text,
  monto numeric(12, 2),
  moneda text check (moneda ~ '^[A-Z]{3}$'),
  ocurrio timestamptz not null default now(),
  evento_id text not null,
  primary key (transaccion, tipo)
);

alter table public.eventos_procesados enable row level security;
alter table public.webhook_log enable row level security;
alter table public.transacciones enable row level security;
-- Sin políticas: nadie desde el navegador. Solo la clave secreta del servidor (que ignora RLS).
revoke all on public.eventos_procesados, public.webhook_log, public.transacciones from anon, authenticated;

-- Busca la cuenta por correo (para enlazar la compra con la usuaria que ya se registró).
create schema if not exists private;
create or replace function private.usuario_por_correo(p_correo text) returns uuid
language sql security definer set search_path = '' stable
as $$ select id from auth.users where lower(email) = lower(p_correo) limit 1 $$;
revoke all on function private.usuario_por_correo(text) from public, anon, authenticated;

create or replace function public.usuario_por_correo(p_correo text) returns uuid
language sql security definer set search_path = '' stable
as $$ select private.usuario_por_correo(p_correo) $$;
revoke all on function public.usuario_por_correo(text) from public, anon, authenticated;

-- (4) Máquina de estados, atómica con la idempotencia y el ledger.
create or replace function public.aplicar_evento_hotmart(
  p_evento_id text, p_tipo text, p_payload_hash text, p_user_id uuid, p_estado text, p_plan text,
  p_vence timestamptz, p_transaccion text, p_suscriptor text, p_producto text, p_oferta text,
  p_monto numeric, p_moneda text, p_economico text
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare v_actual text;
begin
  begin
    insert into public.eventos_procesados (evento_id, tipo, payload_hash) values (p_evento_id, p_tipo, p_payload_hash);
  exception when unique_violation then
    return jsonb_build_object('status', 'duplicado');
  end;

  select estado into v_actual from public.suscripciones where user_id = p_user_id for update;

  -- No resucitar un reembolso/contracargo con un evento de acceso reenviado tarde.
  if v_actual in ('reembolsada', 'contracargo') and p_estado in ('prueba', 'activa') then
    return jsonb_build_object('status', 'ilegal', 'desde', v_actual);
  end if;

  insert into public.suscripciones as s (user_id, estado, plan, vence, hotmart_transaccion, hotmart_suscriptor, prueba_termina, primer_cobro, actualizado)
  values (
    p_user_id, p_estado, p_plan, p_vence, p_transaccion, p_suscriptor,
    case when p_estado = 'prueba' then p_vence else null end,
    case when p_estado = 'activa' then now() else null end,
    now()
  )
  on conflict (user_id) do update set
    estado = excluded.estado,
    plan = coalesce(excluded.plan, s.plan),
    -- cancelación: conserva el acceso ya pagado hasta su vencimiento
    vence = case when excluded.estado = 'cancelada' then coalesce(s.vence, excluded.vence) else excluded.vence end,
    hotmart_transaccion = coalesce(excluded.hotmart_transaccion, s.hotmart_transaccion),
    hotmart_suscriptor = coalesce(excluded.hotmart_suscriptor, s.hotmart_suscriptor),
    prueba_termina = coalesce(excluded.prueba_termina, s.prueba_termina),
    primer_cobro = coalesce(s.primer_cobro, excluded.primer_cobro),
    actualizado = now();

  if p_economico is not null and p_transaccion is not null then
    insert into public.transacciones (transaccion, tipo, user_id, producto, oferta, monto, moneda, evento_id)
    values (p_transaccion, p_economico, p_user_id, p_producto, p_oferta, p_monto, p_moneda, p_evento_id)
    on conflict (transaccion, tipo) do nothing;
  end if;

  return jsonb_build_object('status', 'aplicado', 'estado', p_estado);
end;
$$;
revoke all on function public.aplicar_evento_hotmart(text, text, text, uuid, text, text, timestamptz, text, text, text, text, numeric, text, text)
  from public, anon, authenticated;
