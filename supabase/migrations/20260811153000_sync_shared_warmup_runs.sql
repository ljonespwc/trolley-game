create or replace function app_private.sync_completed_warmup_runs()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if new.status = 'completed' and old.status is distinct from new.status then
    update public.play_runs
    set status = 'checkpoint',
        last_active_at = now()
    where prediction_profile_id = new.id
      and status = 'warmup'
      and current_position = 0;
  end if;
  return new;
end;
$$;

drop trigger if exists prediction_profiles_sync_completed_runs on public.prediction_profiles;
create trigger prediction_profiles_sync_completed_runs
after update of status on public.prediction_profiles
for each row execute function app_private.sync_completed_warmup_runs();

update public.play_runs pr
set status = 'checkpoint',
    last_active_at = now()
from public.prediction_profiles pp
where pr.prediction_profile_id = pp.id
  and pp.status = 'completed'
  and pr.status = 'warmup'
  and pr.current_position = 0;
