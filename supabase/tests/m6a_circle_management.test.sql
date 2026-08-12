begin;
select plan(14);

select is(to_regprocedure('public.refresh_circle_score(uuid,uuid)'), null, 'aggregate Circle scoring function is removed');
select is(to_regprocedure('public.set_circle_named_sharing(uuid,uuid,boolean,text)'), null, 'named Circle sharing function is removed');
select is(to_regclass('public.circle_score_components'), null, 'aggregate Circle score components are removed');
select is(to_regclass('public.analytics_circle_depth'), null, 'Circle-depth analytics view is removed');
select is((select enum_range(null::public.manifest_scope)::text), '{personal}', 'scoring manifests remain Personal-only after Pair scoring removal');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and table_name='circle_memberships' and column_name in ('named_sharing_consent','consent_version','consented_at')), 0, 'aggregate named-sharing fields are removed');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='named_circle_sharing_default'), 0, 'profile aggregate-sharing preference is removed');
select ok(not has_function_privilege('authenticated','public.remove_circle_member(uuid,uuid,uuid)','EXECUTE'), 'browser cannot invoke membership removal directly');

insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('e1000000-0000-4000-8000-000000000001','authenticated','authenticated','owner1@m6a.local',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000002','authenticated','authenticated','owner2@m6a.local',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000003','authenticated','authenticated','shared@m6a.local',now(),now(),now()),
 ('e1000000-0000-4000-8000-000000000004','authenticated','authenticated','outsider@m6a.local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('e1000000-0000-4000-8000-000000000001','Owner One'),
 ('e1000000-0000-4000-8000-000000000002','Owner Two'),
 ('e1000000-0000-4000-8000-000000000003','Shared Friend'),
 ('e1000000-0000-4000-8000-000000000004','Outsider');
insert into public.circles(id,question_set_id,owner_user_id,subject_user_id,title) values
 ('e3000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','Owner One Circle'),
 ('e3000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000002','Owner Two Circle');
insert into public.circle_memberships(circle_id,user_id,role,status) values
 ('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','owner','active'),
 ('e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000002','owner','active');
insert into public.invitations(id,circle_id,subject_user_id,inviter_user_id,channel,token_hash,state,accepted_user_id,acceptance_policy_version,expires_at,claimed_at,started_at,completed_at) values
 ('e4000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','claimable_link',repeat('1',64),'completed','e1000000-0000-4000-8000-000000000003','pair-mutual-v1',now()+interval '1 day',now(),now(),now()),
 ('e4000000-0000-4000-8000-000000000002','e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000002','claimable_link',repeat('2',64),'completed','e1000000-0000-4000-8000-000000000003','pair-mutual-v1',now()+interval '1 day',now(),now(),now());
insert into public.circle_memberships(circle_id,user_id,source_invitation_id,role,status) values
 ('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000003','e4000000-0000-4000-8000-000000000001','predictor','active'),
 ('e3000000-0000-4000-8000-000000000002','e1000000-0000-4000-8000-000000000003','e4000000-0000-4000-8000-000000000002','predictor','active');

select is((select count(*)::integer from public.circle_memberships where user_id='e1000000-0000-4000-8000-000000000003' and status='active'), 2, 'one friend can hold independent memberships in two Circles');
select is((select count(*)::integer from public.circle_memberships where circle_id='e3000000-0000-4000-8000-000000000001'), 2, 'membership does not propagate people from another Circle');
select throws_ok($$select public.remove_circle_member('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000004','e1000000-0000-4000-8000-000000000003')$$, '42501', 'circle owner required', 'an unrelated user cannot remove a member');
select is(public.remove_circle_member('e3000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000003')::text, 'removed', 'the owner can remove a completed invitation member');
select is((select status::text from public.circle_memberships where circle_id='e3000000-0000-4000-8000-000000000002' and user_id='e1000000-0000-4000-8000-000000000003'), 'active', 'removal from one Circle does not affect another');
select throws_ok($$insert into public.circles(question_set_id,owner_user_id,subject_user_id,title) values('10000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','e1000000-0000-4000-8000-000000000001','Duplicate')$$, '23505', null, 'one owner has at most one Circle per exact question set');

select * from finish();
rollback;
