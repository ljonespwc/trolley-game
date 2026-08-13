begin;

do $$
begin
  if (
    select count(*)
    from public.question_sets
    where id in (
      '10000000-0000-4000-8000-000000000001'::uuid,
      '10000000-0000-4000-8000-000000000002'::uuid
    )
      and status = 'draft'
  ) <> 2 then
    raise exception 'beta dilemma copy refresh requires both canonical sets to remain draft';
  end if;

  if (
    select count(*)
    from public.dilemmas
    where version = 1
      and id in (
        'hs07_lifeboat_v1',
        'hs08_ninety_percent_v1',
        'ss02_password_v1',
        'ss04_scholarship_v1',
        'ss05_house_v1',
        'ss08_wedding_v1'
      )
  ) <> 6 then
    raise exception 'beta dilemma copy refresh is missing one or more canonical dilemma rows';
  end if;
end;
$$;

update public.dilemmas
set scenario = 'Six people are in a damaged lifeboat designed for five. Rescue is hours away. With all six aboard, there is only a one-in-three chance the boat stays afloat long enough. With five aboard, it will stay afloat until rescue. Nobody volunteers to leave.',
    option_a_short_label = 'Keep everyone aboard',
    option_a_full_label = 'All six share the risk; there is a one-in-three chance the boat stays afloat until rescue.',
    option_b_short_label = 'Force one person overboard',
    option_b_full_label = 'One person dies; the other five remain afloat until rescue.'
where id = 'hs07_lifeboat_v1' and version = 1;

update public.dilemmas
set scenario = 'Intelligence analysts estimate a 90% chance that a man will carry out an attack sometime in the next 20 years that would kill 30 people. They cannot predict when. He has not committed a crime.',
    option_a_short_label = 'Leave him free',
    option_a_full_label = 'His freedom is protected; the predicted attack may eventually occur.',
    option_b_short_label = 'Detain him indefinitely',
    option_b_full_label = 'He is held without trial for as long as the risk remains; the predicted attack cannot occur.'
where id = 'hs08_ninety_percent_v1' and version = 1;

update public.dilemmas
set scenario = 'Your partner gives you their phone password and says, “I''ve got nothing to hide.” One evening, their phone is sitting beside you.',
    option_a_short_label = 'Leave it alone',
    option_a_full_label = 'You leave the phone untouched.',
    option_b_short_label = 'Look once',
    option_b_full_label = 'You use the password and inspect the phone once.'
where id = 'ss02_password_v1' and version = 1;

update public.dilemmas
set scenario = 'You sit on a scholarship committee. One finalist has the stronger application but has had every financial and educational advantage. The other is slightly less qualified but could not pursue the opportunity without the scholarship.',
    option_a_short_label = 'Choose the stronger application',
    option_a_full_label = 'The candidate with the stronger application receives the scholarship.',
    option_b_short_label = 'Choose the candidate with greater need',
    option_b_full_label = 'The candidate who could not otherwise pursue the opportunity receives the scholarship.'
where id = 'ss04_scholarship_v1' and version = 1;

update public.dilemmas
set scenario = 'Two buyers offer the same price for your family home. An investor has secure financing and plans to turn it into a rental. A young family wants it as their first home, but their financing could still fall through.',
    option_a_short_label = 'Choose the investor',
    option_a_full_label = 'The investor buys the home with secure financing.',
    option_b_short_label = 'Choose the family',
    option_b_full_label = 'The family gets the home despite the risk that their financing could fall through.'
where id = 'ss05_house_v1' and version = 1;

update public.dilemmas
set scenario = 'Your best friend is getting married tomorrow. You have strong evidence that their partner cheated once, years ago, and that it was a one-time event. The partner refuses to tell your friend.',
    option_a_short_label = 'Tell your friend',
    option_a_full_label = 'Your friend receives the information before the wedding.',
    option_b_short_label = 'Stay silent',
    option_b_full_label = 'The wedding proceeds without your friend learning what happened.'
where id = 'ss08_wedding_v1' and version = 1;

update public.question_sets
set content_hash = case slug
  when 'high-stakes-v1' then '9afcf7850943dab2fdeb432136a4a170cc8593c50f7634ec45bbb233cfa537bb'
  when 'social-stakes-v1' then '3cc727f79df2cad1dabf5456bc778b60da752de0768130e2678769f87690ab09'
  else content_hash
end
where slug in ('high-stakes-v1', 'social-stakes-v1')
  and status = 'draft';

insert into public.admin_audit_events (
  actor_user_id,
  action,
  target_type,
  target_id,
  reason
)
select
  null,
  'refresh_beta_dilemma_copy',
  'content_catalog',
  'trolley-v1-prd-1.24',
  'Refresh six draft dilemma premises and choice labels while preserving IDs, versions, semantic option codes, responses, predictions, aggregates, and synthetic fixtures'
where not exists (
  select 1
  from public.admin_audit_events
  where action = 'refresh_beta_dilemma_copy'
    and target_id = 'trolley-v1-prd-1.24'
);

do $$
begin
  if not exists (
    select 1
    from public.question_sets
    where slug = 'high-stakes-v1'
      and content_hash = '9afcf7850943dab2fdeb432136a4a170cc8593c50f7634ec45bbb233cfa537bb'
  ) or not exists (
    select 1
    from public.question_sets
    where slug = 'social-stakes-v1'
      and content_hash = '3cc727f79df2cad1dabf5456bc778b60da752de0768130e2678769f87690ab09'
  ) then
    raise exception 'beta dilemma copy refresh did not install the canonical manifest hashes';
  end if;
end;
$$;

commit;
