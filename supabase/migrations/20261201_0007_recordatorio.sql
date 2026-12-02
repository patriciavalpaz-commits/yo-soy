-- Recordatorio diario (24 · gatillo externo del hábito): un correo a la hora del momento que eligió cada clienta.
alter table public.perfiles add column if not exists recordatorio boolean not null default true;
alter table public.perfiles add column if not exists zona text check (char_length(zona) <= 64);
alter table public.perfiles add column if not exists recordatorio_ultimo date;

-- Reloj: Vercel (plan gratis) solo permite tareas 1 vez al día; el recordatorio necesita revisar CADA HORA (cada zona
-- horaria llega a su hora en un momento distinto). pg_cron + pg_net llaman cada hora a /api/cron/recordatorio con la
-- misma clave CRON_SECRET de Vercel, guardada en Vault (cifrada, nunca en una tabla ni en el código).
-- La clave se carga una vez por SQL con: select vault.create_secret('<CRON_SECRET>', 'cron_secret');
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'yosoy-recordatorio-diario',
  '7 * * * *',
  $$
  select net.http_get(
    url := 'https://yosoycondios.com/api/cron/recordatorio',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    timeout_milliseconds := 30000
  );
  $$
);
