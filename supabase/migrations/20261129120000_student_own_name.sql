-- A signed-in class student's own name, exactly as their teacher typed it,
-- for the "Hi, Aisha!" greeting on Student home. Students still can't read
-- the roster itself (it holds every card password); this returns only their
-- own name, or null for anyone who isn't on a roster.
create function public.my_name()
returns text
language sql stable security definer set search_path = '' as $$
  select s.display_name
  from public.class_students s
  join public.classes c on c.id = s.class_id
  where s.user_id = (select auth.uid())
  order by (c.archived_at is null) desc, s.created_at desc
  limit 1;
$$;
revoke execute on function public.my_name() from public, anon;
grant execute on function public.my_name() to authenticated;
