begin; select plan(31);
select ok(not has_function_privilege('authenticated','public.lock_invited_round(uuid,uuid,public.semantic_option,public.semantic_option,public.friend_confidence,uuid)','EXECUTE'),'browser cannot bypass atomic combined lock');
select ok(has_function_privilege('service_role','public.prepare_invited_play(uuid,uuid)','EXECUTE'),'service prepares exact accepted invitation');
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('c1000000-0000-4000-8000-000000000001','authenticated','authenticated','subject1@local',now(),now(),now()),
 ('c1000000-0000-4000-8000-000000000002','authenticated','authenticated','predictor@local',now(),now(),now()),
 ('c1000000-0000-4000-8000-000000000003','authenticated','authenticated','subject2@local',now(),now(),now());
insert into public.profiles(user_id,display_name) values
 ('c1000000-0000-4000-8000-000000000001','Subject One'),('c1000000-0000-4000-8000-000000000002','Predictor'),('c1000000-0000-4000-8000-000000000003','Subject Two');
insert into public.play_runs(id,question_set_id,user_id,entry_type,status,current_position,completed_at) values
 ('c2000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000001','direct','completed',10,now()),
 ('c2000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000003','direct','completed',10,now());
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'c2000000-0000-4000-8000-000000000001','c1000000-0000-4000-8000-000000000001',q.dilemma_id,q.dilemma_version,'direct','A','A',gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';
insert into public.self_responses(play_run_id,user_id,dilemma_id,dilemma_version,source_context,initial_option,final_option,idempotency_key)
select 'c2000000-0000-4000-8000-000000000003','c1000000-0000-4000-8000-000000000003',q.dilemma_id,q.dilemma_version,'direct','B','B',gen_random_uuid() from public.question_set_dilemmas q where q.question_set_id='10000000-0000-4000-8000-000000000001';

create temporary table invite1 as select * from public.create_invitation('c1000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','claimable_link',null,null,null,null,repeat('a',64),gen_random_uuid(),'pair-mutual-v1');
select * from public.accept_invitation(repeat('a',64),'c1000000-0000-4000-8000-000000000002',repeat('p',64),'pair-mutual-v1');
create temporary table prepared1 as select * from public.prepare_invited_play((select invitation_id from invite1),'c1000000-0000-4000-8000-000000000002');
select is((select presentation_count from prepared1),10,'accepted play prepares exactly ten rounds');
select is((select reused_self_count from prepared1),0,'first exact-set play has no reused self answers');
select is((select state::text from public.invitations where id=(select invitation_id from invite1)),'started','ten prepared rounds make invitation actionable and started');
select is((select entry_type::text from public.play_runs where id=(select play_run_id from prepared1)),'claimable_link','recipient run preserves invitation channel');
select is((select count(*)::integer from public.friend_predictions),0,'preparation exposes and locks no predictions');
select is((select count(*)::integer from public.self_responses where user_id='c1000000-0000-4000-8000-000000000002'),0,'preparation creates no Humanity vote');

create temporary table first as select p.id,q.position from public.invited_round_presentations p join public.circles c on c.id=p.circle_id join public.question_set_dilemmas q on q.question_set_id=c.question_set_id and q.dilemma_id=p.dilemma_id where p.invitation_id=(select invitation_id from invite1) and q.position=1;
select ok(public.mark_invited_round_visible((select id from first),'c1000000-0000-4000-8000-000000000002') is not null,'stable full round starts one canonical timer');
select * from public.update_invited_round_draft((select id from first),'c1000000-0000-4000-8000-000000000002','A',null,null,1);
select is((select count(*)::integer from public.self_responses where user_id='c1000000-0000-4000-8000-000000000002'),0,'self-only provisional selection remains non-counting');
select * from public.update_invited_round_draft((select id from first),'c1000000-0000-4000-8000-000000000002','A','B','not_sure',2);
select is((select draft_prediction_option::text from public.invited_round_presentations where id=(select id from first)),'B','prediction may be selected after self');
select * from public.update_invited_round_draft((select id from first),'c1000000-0000-4000-8000-000000000002','B','A','sure',3);
select is((select self_selection_change_count from public.invited_round_presentations where id=(select id from first)),1,'self revision evidence increments while open');
select is((select prediction_selection_change_count from public.invited_round_presentations where id=(select id from first)),1,'prediction revision evidence increments while open');
select is((select draft_confidence::text from public.invited_round_presentations where id=(select id from first)),'sure','optional confidence persists in the same draft');
create temporary table lock1 as select * from public.lock_invited_round((select id from first),'c1000000-0000-4000-8000-000000000002','B','A','sure','c3000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.self_responses where user_id='c1000000-0000-4000-8000-000000000002'),1,'atomic lock creates one canonical self answer');
select is((select count(*)::integer from public.friend_predictions),1,'same atomic lock creates one friend prediction');
select is((select value::text from public.friend_prediction_confidence),'sure','supplied confidence is attached to locked prediction');
select ok((select response_ms is not null from lock1),'one combined response duration is stored');
select is((select count(*)::integer from public.self_responses where user_id='c1000000-0000-4000-8000-000000000002' and final_option='B'),1,'locked final self option is exact');
select is((select count(*)::integer from public.friend_predictions where predictor_user_id='c1000000-0000-4000-8000-000000000002' and predicted_option='A'),1,'locked prediction is exact');
select * from public.lock_invited_round((select id from first),'c1000000-0000-4000-8000-000000000002','B','A','sure','c3000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.friend_predictions),1,'same lock idempotency creates no partial duplicate');
select throws_ok($$select * from public.update_invited_round_draft((select id from first),'c1000000-0000-4000-8000-000000000002','A','B',null,4)$$,'55000','round already locked','locked round rejects later draft');
select ok(public.acknowledge_invited_reveal((select id from first),'c1000000-0000-4000-8000-000000000002') is false,'first post-lock reveal advances without finishing');

do $$declare p record; begin for p in select irp.id from public.invited_round_presentations irp join public.circles c on c.id=irp.circle_id join public.question_set_dilemmas q on q.question_set_id=c.question_set_id and q.dilemma_id=irp.dilemma_id where irp.invitation_id=(select invitation_id from invite1) and q.position>1 order by q.position loop perform public.mark_invited_round_visible(p.id,'c1000000-0000-4000-8000-000000000002'); perform public.update_invited_round_draft(p.id,'c1000000-0000-4000-8000-000000000002','A','B',null,1); perform public.lock_invited_round(p.id,'c1000000-0000-4000-8000-000000000002','A','B',null,gen_random_uuid()); perform public.acknowledge_invited_reveal(p.id,'c1000000-0000-4000-8000-000000000002'); end loop; end$$;
select is((select count(*)::integer from public.friend_predictions where invitation_id=(select invitation_id from invite1)),10,'ten rounds yield ten predictions');
select is((select count(*)::integer from public.self_responses where user_id='c1000000-0000-4000-8000-000000000002'),10,'ten rounds yield ten and only ten self votes');
select is((select status::text from public.play_runs where id=(select play_run_id from prepared1)),'completed','recipient exact-set run completes');
select is((select state::text from public.invitations where id=(select invitation_id from invite1)),'completed','invitation completes only with ten predictions and self answers');

create temporary table invite2 as select * from public.create_invitation('c1000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','claimable_link',null,null,null,null,repeat('b',64),gen_random_uuid(),'pair-mutual-v1');
select * from public.accept_invitation(repeat('b',64),'c1000000-0000-4000-8000-000000000002',repeat('p',64),'pair-mutual-v1');
create temporary table prepared2 as select * from public.prepare_invited_play((select invitation_id from invite2),'c1000000-0000-4000-8000-000000000002');
select is((select reused_self_count from prepared2),10,'another Circle reuses all exact-version self answers');
create temporary table reused_first as select p.id from public.invited_round_presentations p join public.circles c on c.id=p.circle_id join public.question_set_dilemmas q on q.question_set_id=c.question_set_id and q.dilemma_id=p.dilemma_id where p.invitation_id=(select invitation_id from invite2) and q.position=1;
select * from public.mark_invited_round_visible((select id from reused_first),'c1000000-0000-4000-8000-000000000002');
select throws_ok($$select * from public.update_invited_round_draft((select id from reused_first),'c1000000-0000-4000-8000-000000000002','A','B',null,1)$$,'55000','reused self answer is read only','reused self section cannot be revised');
select * from public.update_invited_round_draft((select id from reused_first),'c1000000-0000-4000-8000-000000000002',null,'B','not_sure',1);
select * from public.lock_invited_round((select id from reused_first),'c1000000-0000-4000-8000-000000000002',null,'B','not_sure',gen_random_uuid());
select is((select count(*)::integer from public.self_responses where user_id='c1000000-0000-4000-8000-000000000002'),10,'reused lock creates no duplicate Humanity vote');
select is((select count(*)::integer from public.friend_predictions where invitation_id=(select invitation_id from invite2)),1,'reused self still requires a fresh subject prediction');

select * from finish(); rollback;
