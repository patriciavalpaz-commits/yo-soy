-- Panel del dueño (21 / 36 / 40 / 61). Todas las tablas nuevas son SOLO-SERVIDOR: RLS activo y SIN políticas para
-- anon/authenticated → ninguna clienta puede leerlas ni escribirlas, ni con la API directa. El panel las consulta
-- desde el servidor con la clave secreta, DESPUÉS de verificar sesión + rol admin + segundo factor (aal2).

-- (1) Quién es admin. Se asigna a mano por SQL; no hay ninguna ruta que lo cree.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  creado timestamptz not null default now()
);

-- (2) Eventos de producto (contrato de 36; fuente de verdad server-side). Se escriben vía /api/eventos.
create table if not exists public.event_log (
  id bigint generated always as identity primary key,
  evento text not null check (evento in (
    'landing_vista', 'onboarding_iniciado', 'onboarding_paso_completado', 'onboarding_completado',
    'resultado_visto', 'paywall_visto', 'paywall_plan_elegido', 'checkout_iniciado',
    'app_abierta', 'sesion_iniciada', 'pausa_completada', 'error_cliente'
  )),
  user_id uuid references auth.users (id) on delete set null,
  session_id text not null check (char_length(session_id) between 8 and 64),
  source text check (char_length(source) <= 64),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) <= 2048),
  creado timestamptz not null default now()
);
create index if not exists event_log_evento_creado_idx on public.event_log (evento, creado desc);
create index if not exists event_log_user_idx on public.event_log (user_id, creado desc);
create index if not exists event_log_session_idx on public.event_log (session_id, creado desc);

-- (3) Errores que viven las clientas (Error Boundaries + catch del servidor), vía /api/errores.
create table if not exists public.error_log (
  id bigint generated always as identity primary key,
  mensaje text not null check (char_length(mensaje) <= 500),
  contexto text check (char_length(contexto) <= 120),
  ruta text check (char_length(ruta) <= 200),
  user_id uuid references auth.users (id) on delete set null,
  session_id text check (char_length(session_id) <= 64),
  creado timestamptz not null default now()
);
create index if not exists error_log_creado_idx on public.error_log (creado desc);

-- (4) Gasto de adquisición por canal (lo anota la dueña; Hotmart no lo sabe).
create table if not exists public.acquisition_spend (
  id bigint generated always as identity primary key,
  canal text not null check (canal in ('afiliados', 'meta_ads', 'tiktok_ads', 'google_ads', 'organico', 'email', 'otro')),
  monto_minor bigint not null check (monto_minor >= 0),
  moneda text not null default 'USD' check (moneda ~ '^[A-Z]{3}$'),
  desde date not null,
  hasta date not null check (hasta >= desde),
  nota text check (char_length(nota) <= 200),
  creado timestamptz not null default now()
);

-- (5) Costos para la ganancia: impuestos y tarifa estimada de Hotmart (si un pago no trae comisiones reales).
create table if not exists public.costos_config (
  id smallint primary key default 1 check (id = 1),
  impuestos_pct numeric(5, 2) not null default 0 check (impuestos_pct between 0 and 60),
  hotmart_pct_estimado numeric(5, 2) not null default 9.9 check (hotmart_pct_estimado between 0 and 50),
  hotmart_fija_minor_estimada integer not null default 50 check (hotmart_fija_minor_estimada >= 0),
  actualizado timestamptz not null default now()
);
insert into public.costos_config (id) values (1) on conflict (id) do nothing;

create table if not exists public.costos_fijos (
  id bigint generated always as identity primary key,
  concepto text not null check (char_length(concepto) between 1 and 60),
  monto_minor bigint not null check (monto_minor >= 0),
  moneda text not null default 'USD' check (moneda ~ '^[A-Z]{3}$'),
  periodicidad text not null check (periodicidad in ('mensual', 'anual')),
  activo boolean not null default true,
  creado timestamptz not null default now()
);

-- (6) Ledger con dinero en unidad menor + comisiones reales del aviso de Hotmart (61 Gate 7).
alter table public.transacciones add column if not exists monto_minor bigint;
alter table public.transacciones add column if not exists comision_hotmart_minor bigint;
alter table public.transacciones add column if not exists comision_afiliado_minor bigint;
alter table public.transacciones add column if not exists neto_minor bigint;
alter table public.transacciones add column if not exists afiliado text;

-- (7) Origen de cada clienta (lo escribe solo el webhook) y acceso de cortesía dado a mano por la dueña.
alter table public.suscripciones add column if not exists origen text check (char_length(origen) <= 64);
alter table public.suscripciones add column if not exists cortesia_nota text check (char_length(cortesia_nota) <= 200);
alter table public.suscripciones drop constraint if exists suscripciones_estado_check;
alter table public.suscripciones add constraint suscripciones_estado_check
  check (estado in ('gratis', 'prueba', 'activa', 'atrasada', 'cancelada', 'vencida', 'reembolsada', 'contracargo', 'cortesia'));

-- (8) Blindaje: RLS en todo y cero acceso de cliente a las tablas nuevas.
do $$
declare t text;
begin
  foreach t in array array['admins', 'event_log', 'error_log', 'acquisition_spend', 'costos_config', 'costos_fijos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
