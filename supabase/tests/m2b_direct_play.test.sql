begin;

select plan(34);

select ok(not has_function_privilege('anon', 'public.prepare_direct_play(uuid,uuid)', 'EXECUTE'), 'anonymous clients cannot prepare direct play');
select ok(has_function_privilege('service_role', 'public.lock_direct_self_answer(uuid,uuid,public.semantic_option,timestamptz,integer,uuid)', 'EXECUTE'), 'service role mediates direct locks');

insert into public.guest_sessions (id, cookie_hash, age_16_confirmed_at, expires_at)
values ('61000000-0000-4000-8000-000000000001', repeat('a', 64), now(), now() + interval '30 days');

create temporary table m2b_start as
select * from public.start_guest_play(
  '61000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  'trolley-warmups-v2', repeat('b', 64),
  '[
    {"question_id":"warm_recipe_timer_v2","question_version":2,"position":1,"option_order_variant":"AB"},
    {"question_id":"warm_arcade_prize_v2","question_version":2,"position":2,"option_order_variant":"BA"},
    {"question_id":"warm_movie_talker_v2","question_version":2,"position":3,"option_order_variant":"AB"},
    {"question_id":"warm_dinner_bill_v2","question_version":2,"position":4,"option_order_variant":"BA"},
    {"question_id":"warm_finale_wait_v2","question_version":2,"position":5,"option_order_variant":"AB"},
    {"question_id":"warm_new_city_v2","question_version":2,"position":6,"option_order_variant":"BA"}
  ]'::jsonb
);

select * from public.submit_guest_warmup('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start), 'warm_recipe_timer_v2', 2, 'A', '71000000-0000-4000-8000-000000000001');
select * from public.submit_guest_warmup('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start), 'warm_arcade_prize_v2', 2, 'B', '71000000-0000-4000-8000-000000000002');
select * from public.submit_guest_warmup('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start), 'warm_movie_talker_v2', 2, 'A', '71000000-0000-4000-8000-000000000003');
select * from public.submit_guest_warmup('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start), 'warm_dinner_bill_v2', 2, 'B', '71000000-0000-4000-8000-000000000004');
select * from public.submit_guest_warmup('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start), 'warm_finale_wait_v2', 2, 'A', '71000000-0000-4000-8000-000000000005');
select * from public.submit_guest_warmup('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start), 'warm_new_city_v2', 2, 'B', '71000000-0000-4000-8000-000000000006');

select is((select presentation_count from public.prepare_direct_play('61000000-0000-4000-8000-000000000001', (select play_run_id from m2b_start))), 10, 'prepare creates ten presentations');
select is((select count(distinct position)::integer from public.dilemma_presentations where play_run_id = (select play_run_id from m2b_start)), 10, 'all ten positions are unique');
select is((select count(*)::integer from public.dilemma_presentations where play_run_id = (select play_run_id from m2b_start) and option_order_variant in ('AB', 'BA')), 10, 'every presentation pins a valid option order');
select is((select status::text from public.play_runs where id = (select play_run_id from m2b_start)), 'playing', 'prepared run is playing');

create temporary table first_presentation as
select id, first_rendered_at from public.dilemma_presentations
where play_run_id = (select play_run_id from m2b_start) and position = 1;

create temporary table first_visible as
select * from public.mark_direct_dilemma_visible(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation),
  '72000000-0000-4000-8000-000000000001', '72000000-0000-4000-8000-000000000002');
select ok((select canonical_first_rendered_at is not null from first_visible), 'stable render persists the canonical timer start');
select ok(not (select already_marked from first_visible), 'first visible mark wins');

create temporary table visible_retry as
select * from public.mark_direct_dilemma_visible(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation),
  '72000000-0000-4000-8000-000000000003', '72000000-0000-4000-8000-000000000004');
select is((select canonical_first_rendered_at from visible_retry), (select canonical_first_rendered_at from first_visible), 'duplicate tab cannot reset the earliest timer');
select ok((select already_marked from visible_retry), 'later visible mark reports canonical reuse');

create temporary table paused_timer as
select * from public.set_direct_dilemma_timer_visibility(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation), false);
select pg_sleep(0.1);
create temporary table still_paused_timer as
select * from public.set_direct_dilemma_timer_visibility(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation), false);
select ok(
  abs((select active_elapsed_ms from still_paused_timer) - (select active_elapsed_ms from paused_timer)) < 25,
  'active decision timing pauses while the document is hidden'
);
create temporary table resumed_timer as
select * from public.set_direct_dilemma_timer_visibility(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation), true);
select ok((select timer_paused_ms >= 75 from public.dilemma_presentations where id = (select id from first_presentation)), 'hidden time is accumulated durably');
select pg_sleep(0.1);
create temporary table running_timer as
select * from public.set_direct_dilemma_timer_visibility(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation), true);
select ok((select active_elapsed_ms from running_timer) > (select active_elapsed_ms from resumed_timer), 'active decision timing resumes when the document is visible');
select ok((select timer_paused_at is null from public.dilemma_presentations where id = (select id from first_presentation)), 'resuming clears the open pause marker');

select * from public.update_direct_answer_draft(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation),
  'A', 1, 'direct-draft-v1', '73000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 0, 'a provisional draft creates no canonical answer');

create temporary table changed_draft as
select * from public.update_direct_answer_draft(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation),
  'B', 2, 'direct-draft-v1', '73000000-0000-4000-8000-000000000002');
select is((select canonical_option::text from changed_draft), 'B', 'draft can switch freely before lock');
select is((select selection_change_count from changed_draft), 1, 'a semantic switch increments change evidence');

create temporary table stale_draft as
select * from public.update_direct_answer_draft(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation),
  'A', 1, 'direct-draft-v1', '73000000-0000-4000-8000-000000000003');
select ok((select stale from stale_draft), 'out-of-order draft is rejected as stale');
select is((select canonical_option::text from stale_draft), 'B', 'stale draft cannot overwrite the newer option');

create temporary table first_lock as
select * from public.lock_direct_self_answer(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation), 'B',
  (select canonical_first_rendered_at from first_visible), 0,
  '74000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 1, 'explicit lock creates one canonical answer');
select is((select initial_option::text from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 'A', 'first provisional option is preserved');
select is((select final_option::text from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 'B', 'final locked option is preserved');
select is((select selection_change_count from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 1, 'locked answer freezes change evidence');
select ok((select response_ms is not null from first_lock), 'valid displayed timing is stored from canonical server timestamps');

select * from public.lock_direct_self_answer(
  '61000000-0000-4000-8000-000000000001', (select id from first_presentation), 'B',
  (select canonical_first_rendered_at from first_visible), 0,
  '74000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 1, 'idempotent lock retry creates no duplicate vote');
select throws_ok(
  $$select * from public.update_direct_answer_draft(
    '61000000-0000-4000-8000-000000000001', (select id from first_presentation),
    'A', 3, 'direct-draft-v1', '73000000-0000-4000-8000-000000000004')$$,
  '55000', 'answer is already locked', 'locked answer rejects later drafts'
);
select throws_ok(
  $$update public.self_responses set final_option = 'A' where id = (select response_id from first_lock)$$,
  '55000', 'locked response records are immutable', 'locked answer row is immutable'
);
select is((select current_position from public.play_runs where id = (select play_run_id from m2b_start)), 1, 'run advances exactly one position after lock');

do $$
declare
  p record;
  visible_at timestamptz;
begin
  for p in
    select id, position from public.dilemma_presentations
    where play_run_id = (select play_run_id from m2b_start) and position between 2 and 10
    order by position
  loop
    select canonical_first_rendered_at into visible_at
    from public.mark_direct_dilemma_visible(
      '61000000-0000-4000-8000-000000000001', p.id, gen_random_uuid(), gen_random_uuid());
    perform public.update_direct_answer_draft(
      '61000000-0000-4000-8000-000000000001', p.id, 'A', 1, 'direct-draft-v1', gen_random_uuid());
    perform public.lock_direct_self_answer(
      '61000000-0000-4000-8000-000000000001', p.id, 'A', visible_at, 0, gen_random_uuid());
  end loop;
end;
$$;

select is((select count(*)::integer from public.self_responses where play_run_id = (select play_run_id from m2b_start)), 10, 'ten dilemmas produce ten and only ten canonical votes');
select is((select current_position from public.play_runs where id = (select play_run_id from m2b_start)), 10, 'ten locks advance the run to position ten');
select is((select status::text from public.play_runs where id = (select play_run_id from m2b_start)), 'checkpoint', 'M2B stops at the post-answer checkpoint');

create temporary table second_mode as
select * from public.start_guest_play(
  '61000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  'trolley-warmups-v2', repeat('b', 64), '[]'::jsonb
);
select * from public.prepare_direct_play('61000000-0000-4000-8000-000000000001', (select play_run_id from second_mode));
select is((select count(distinct play_run_id)::integer from public.dilemma_presentations where play_run_id in ((select play_run_id from m2b_start),(select play_run_id from second_mode))), 2, 'the other mode receives isolated presentations');

create temporary table other_visible as
select * from public.mark_direct_dilemma_visible(
  '61000000-0000-4000-8000-000000000001',
  (select id from public.dilemma_presentations where play_run_id = (select play_run_id from second_mode) and position = 1),
  gen_random_uuid(), gen_random_uuid());
select * from public.update_direct_answer_draft(
  '61000000-0000-4000-8000-000000000001',
  (select id from public.dilemma_presentations where play_run_id = (select play_run_id from second_mode) and position = 1),
  'B', 1, 'direct-draft-v1', gen_random_uuid());
create temporary table invalid_timing_lock as
select * from public.lock_direct_self_answer(
  '61000000-0000-4000-8000-000000000001',
  (select id from public.dilemma_presentations where play_run_id = (select play_run_id from second_mode) and position = 1),
  'B', now() - interval '1 day', 0, gen_random_uuid());
select ok((select response_ms is null from invalid_timing_lock), 'invalid timing becomes null without blocking the answer');
select is((select count(distinct play_run_id)::integer from public.self_responses where play_run_id in ((select play_run_id from m2b_start),(select play_run_id from second_mode))), 2, 'answers never cross mode-bound runs');

select * from finish();
rollback;
