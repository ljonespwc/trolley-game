-- Keep persisted question-set metadata aligned with the v1.14 invitation flow.
-- This changes framing copy and its catalog manifest only; dilemma versions and
-- every existing answer remain untouched.

update public.question_sets
set tagline = 'Relationships are on the line. Secrets, loyalty, money, ambition—and ten choices worth comparing afterward.',
    content_hash = '3f43a387122e310af02e2d4d55e7250fb808e8f7c4a5ac1c61879a513169d967'
where slug = 'social-stakes-v1'
  and version = 1;
