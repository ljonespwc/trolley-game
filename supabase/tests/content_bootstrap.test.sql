begin;

select plan(14);

select is((select count(*)::integer from public.question_sets), 2,
  'migration-only bootstrap contains exactly two question sets');
select is((select count(*)::integer from public.profile_questions), 10,
  'migration-only bootstrap contains exactly ten warm-ups');
select is((select count(*)::integer from public.dilemmas), 20,
  'migration-only bootstrap contains exactly twenty dilemmas');
select is((select count(*)::integer from public.question_set_profile_questions), 20,
  'both question sets map the shared ten-question warm-up bank');
select is((select count(*)::integer from public.question_set_dilemmas), 20,
  'migration-only bootstrap contains exactly twenty dilemma mappings');
select is((select count(*)::integer from public.fixture_base_rates
  where fixture_version = 'local-fixture-v1-not-pilot'), 20,
  'migration-only bootstrap contains the explicitly non-pilot local fixtures');

select is((select count(distinct warmup_bank_version)::integer from public.question_sets), 1,
  'both modes reference the same warm-up bank version');
select is((select count(*)::integer from public.question_sets where status = 'draft'), 2,
  'the bootstrap leaves both sets draft until the editorial release gate');
select is((select content_hash from public.question_sets where slug = 'high-stakes-v1'),
  'd331d60276f22cc7fafd9857dac37f71a7a6d9443e349fc1db60bb171279acb7',
  'High Stakes database hash matches the validated typed catalog');
select is((select content_hash from public.question_sets where slug = 'social-stakes-v1'),
  'f313e3fbd0dce2a18b3498e32f03238308dada1e61f0389def7ffd5100d73141',
  'Social Stakes database hash matches the validated typed catalog');

select is(
  (select array_agg(qsd.dilemma_id order by qsd.position)
   from public.question_set_dilemmas qsd
   join public.question_sets qs on qs.id = qsd.question_set_id
   where qs.slug = 'high-stakes-v1'),
  array[
    'hs03_friend_five_v1', 'hs01_stranger_caused_v1', 'hs02_doctor_v1',
    'hs04_last_ventilator_v1', 'hs05_volunteer_withdraws_v1', 'hs06_ten_years_v1',
    'hs07_lifeboat_v1', 'hs08_ninety_percent_v1', 'hs09_ai_diagnosis_v1',
    'hs10_perfect_copy_v1'
  ]::text[],
  'High Stakes mapping preserves the canonical order');
select is(
  (select array_agg(qsd.dilemma_id order by qsd.position)
   from public.question_set_dilemmas qsd
   join public.question_sets qs on qs.id = qsd.question_set_id
   where qs.slug = 'social-stakes-v1'),
  array[
    'ss01_wallet_v1', 'ss02_password_v1', 'ss03_promotion_v1',
    'ss04_scholarship_v1', 'ss05_house_v1', 'ss06_layoff_v1',
    'ss07_inheritance_v1', 'ss08_wedding_v1', 'ss09_memory_v1',
    'ss10_dream_job_v1'
  ]::text[],
  'Social Stakes mapping preserves the canonical order');
select is((select count(*)::integer from public.question_set_dilemmas where checkpoint = 'A'), 10,
  'each mode has exactly five checkpoint-A dilemmas');
select is((select count(*)::integer from public.admin_audit_events
  where action = 'sync_v1_content_catalog' and target_id = 'trolley-v1-prd-1.21'), 1,
  'the forward bootstrap records one idempotent catalog synchronization event');

select * from finish();
rollback;
