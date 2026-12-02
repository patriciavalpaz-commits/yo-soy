-- Recordatorio diario (24 · gatillo externo del hábito): un correo a la hora del momento que eligió cada clienta.
alter table public.perfiles add column if not exists recordatorio boolean not null default true;
alter table public.perfiles add column if not exists zona text check (char_length(zona) <= 64);
alter table public.perfiles add column if not exists recordatorio_ultimo date;

-- Reloj: Vercel (plan gratis) solo permite tareas 1 vez al día; el recordatorio necesita revisar CADA HORA (cada zona
-- horaria llega a su hora en un momento distinto). pg_cron + pg_net llaman cada hora a /api/cron/recordatorio.
-- Sin clave: el endpoint es idempotente (reclamo atómico por día) y solo responde conteos, así que llamarlo de más es
-- inofensivo y la base no guarda ningún secreto.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'yosoy-recordatorio-diario',
  '7 * * * *',
  $$ select net.http_get(url := 'https://yosoycondios.com/api/cron/recordatorio', timeout_milliseconds := 30000); $$
);
