begin;

select plan(21);

select is((select count(*)::integer from public.question_sets), 2,
  'migration-only bootstrap contains exactly two question sets');
select is((select count(*)::integer from public.profile_questions), 16,
  'migration-only bootstrap preserves ten v1 warm-ups and adds six v2 warm-ups');
select is((select count(*)::integer from public.dilemmas), 20,
  'migration-only bootstrap contains exactly twenty dilemmas');
select is((select count(*)::integer from public.question_set_profile_questions), 32,
  'both question sets map twelve active v2 entries plus twenty rollout-compatible v1 entries');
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
  '9afcf7850943dab2fdeb432136a4a170cc8593c50f7634ec45bbb233cfa537bb',
  'High Stakes database hash matches the validated typed catalog');
select is((select content_hash from public.question_sets where slug = 'social-stakes-v1'),
  '3cc727f79df2cad1dabf5456bc778b60da752de0768130e2678769f87690ab09',
  'Social Stakes database hash matches the validated typed catalog');

select is((select scenario from public.dilemmas where id = 'hs07_lifeboat_v1' and version = 1),
  'Six people are in a damaged lifeboat designed for five. Rescue is hours away. With all six aboard, there is only a one-in-three chance the boat stays afloat long enough. With five aboard, it will stay afloat until rescue. Nobody volunteers to leave.',
  'The Lifeboat includes a credible shared-risk alternative');
select is((select option_b_short_label from public.dilemmas where id = 'hs08_ninety_percent_v1' and version = 1),
  'Detain him indefinitely',
  'Ninety Percent Sure aligns preventive detention with the uncertain threat horizon');
select is((select option_a_short_label from public.dilemmas where id = 'ss02_password_v1' and version = 1),
  'Leave it alone',
  'The Password keeps its action scoped to the current moment');
select is((select option_b_short_label from public.dilemmas where id = 'ss04_scholarship_v1' and version = 1),
  'Choose the candidate with greater need',
  'The Scholarship uses neutral parallel candidate labels');
select is((select option_a_short_label from public.dilemmas where id = 'ss05_house_v1' and version = 1),
  'Choose the investor',
  'The House uses neutral parallel buyer labels');
select is((select option_b_short_label from public.dilemmas where id = 'ss08_wedding_v1' and version = 1),
  'Stay silent',
  'The Wedding closes the partner-disclosure third path');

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
  where action = 'activate_prediction_profile_v2' and target_id = 'trolley-v1-prd-1.23'), 1,
  'the forward bootstrap records one idempotent prediction-profile v2 event');
select is((select count(*)::integer from public.admin_audit_events
  where action = 'refresh_beta_dilemma_copy' and target_id = 'trolley-v1-prd-1.24'), 1,
  'the forward bootstrap records one idempotent beta dilemma-copy event');

select * from finish();
rollback;
