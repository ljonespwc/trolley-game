begin;

select plan(4);

select has_table('public', 'personal_result_commentaries', 'completed runs can persist one optional commentary');
select ok(not has_table_privilege('anon', 'public.personal_result_commentaries', 'SELECT'), 'anonymous browser role cannot read commentary rows directly');
select ok(not has_table_privilege('authenticated', 'public.personal_result_commentaries', 'SELECT'), 'authenticated browser role cannot read commentary rows directly');

insert into public.guest_sessions (id,cookie_hash,expires_at)
values ('91000000-0000-4000-8000-000000000001',repeat('a',64),now()+interval '1 day');
insert into public.prediction_profiles (id,warmup_bank_version,guest_session_id,status,assignment_hash,completed_at)
values ('92000000-0000-4000-8000-000000000001','trolley-warmups-v1','91000000-0000-4000-8000-000000000001','completed',repeat('b',64),now());
insert into public.play_runs (id,question_set_id,prediction_profile_id,guest_session_id,entry_type,status,current_position,completed_at)
values ('93000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','92000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000001','direct','completed',10,now());
insert into public.personal_result_commentaries
  (play_run_id,prompt_version,model_id,status,content,completed_at)
values (
  '93000000-0000-4000-8000-000000000001','trolley-result-commentary-v1','gemini-3.1-flash-lite','ready',
  '{"headline":"A","opening":"B","callouts":[{"title":"C","commentary":"D"},{"title":"E","commentary":"F"},{"title":"G","commentary":"H"}],"parting_shot":"I"}'::jsonb,
  now()
);
select throws_ok(
  $$insert into public.personal_result_commentaries (play_run_id,prompt_version,model_id,status) values ('93000000-0000-4000-8000-000000000001','trolley-result-commentary-v1','gemini-3.1-flash-lite','generating')$$,
  '23505','duplicate key value violates unique constraint "personal_result_commentaries_play_run_id_prompt_version_key"','one prompt version generates at most once per completed run');

select * from finish();
rollback;
