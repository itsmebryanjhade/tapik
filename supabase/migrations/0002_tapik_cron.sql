-- Prereq: Vault secrets `app_url` (no trailing slash) and `cron_secret` (= CRON_SECRET env) must exist.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Re-runnable: drop any existing job first.
select cron.unschedule('tapik-escalate')
where exists (select 1 from cron.job where jobname = 'tapik-escalate');

select cron.schedule('tapik-escalate', '*/5 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'app_url') || '/api/cron/escalate',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret'),
      'Content-Type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  )
$$);
