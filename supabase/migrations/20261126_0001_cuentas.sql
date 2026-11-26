-- Yo Soy — cuentas: perfil (respuestas del recorrido), pausas diarias y suscripción.
-- RLS en TODA tabla, políticas con (select auth.uid()) y columnas de política indexadas (25).

-- Perfil: las respuestas del recorrido de inicio.
create table public.perfiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '' check (char_length(nombre) <= 40),
  animo text check (animo in ('ansiosa', 'cansada', 'lejos', 'en-paz', 'otra')),
  animo_otro text check (char_length(animo_otro) <= 80),
  pesos text[] not null default '{}' check (
    cardinality(pesos) <= 6 and pesos <@ array['trabajo', 'familia', 'dinero', 'salud', 'fe', 'otra']::text[]
  ),
  experiencia text check (experiencia in ('cobro', 'abandono', 'primera')),
  momento text check (momento in ('despertar', 'descanso', 'dormir')),
  dias smallint not null default 7 check (dias between 1 and 7),
  fondo boolean not null default false,
  fondo_id text not null default 'cruz' check (fondo_id in ('cruz', 'biblia', 'puerta')),
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

-- Una fila por día: el ánimo con el que llegó y si completó la pausa (la racha se calcula de aquí).
create table public.pausas (
  user_id uuid not null references auth.users (id) on delete cascade,
  fecha date not null,
  animo text not null check (animo in ('ansiosa', 'cansada', 'lejos', 'en-paz', 'otra')),
  completada boolean not null default false,
  actualizado timestamptz not null default now(),
  primary key (user_id, fecha),
  check (fecha <= (now() at time zone 'utc')::date + 1)
);

-- Suscripción: SOLO la escribe el servidor (webhook de Hotmart con la clave secreta). La usuaria solo la lee.
create table public.suscripciones (
  user_id uuid primary key references auth.users (id) on delete cascade,
  estado text not null default 'gratis' check (estado in ('gratis', 'prueba', 'activa', 'cancelada', 'reembolsada')),
  plan text check (plan in ('anual', 'mensual')),
  vence timestamptz,
  hotmart_transaccion text,
  actualizado timestamptz not null default now()
);

alter table public.perfiles enable row level security;
alter table public.pausas enable row level security;
alter table public.suscripciones enable row level security;

-- perfiles: cada una ve y edita solo el suyo.
create policy "perfil_select_propio" on public.perfiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "perfil_insert_propio" on public.perfiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "perfil_update_propio" on public.perfiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- pausas: solo las propias (sin delete: el historial no se borra desde el navegador).
create policy "pausas_select_propias" on public.pausas for select to authenticated using ((select auth.uid()) = user_id);
create policy "pausas_insert_propias" on public.pausas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "pausas_update_propias" on public.pausas for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- suscripciones: solo lectura de la propia. Sin políticas de escritura → nadie la cambia desde el navegador.
create policy "suscripcion_select_propia" on public.suscripciones for select to authenticated using ((select auth.uid()) = user_id);

-- Sin acceso anónimo.
revoke all on public.perfiles, public.pausas, public.suscripciones from anon;
revoke insert, update, delete on public.suscripciones from authenticated;

-- Índice para el cálculo de racha (las PK ya cubren user_id).
create index pausas_user_fecha_desc on public.pausas (user_id, fecha desc);
