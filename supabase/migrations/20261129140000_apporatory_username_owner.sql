-- Reserved usernames that one particular account may still use: "apporatory"
-- belongs to Apporatory's own Google account (Damian, 29 November 2026).
-- The owner is recognised only from the signed-in session (auth.uid()), by
-- its account id, or by its verified email in auth.users if the account is
-- ever re-created. Nothing the browser sends can claim it. For everyone else
-- the name stays reserved, and names that merely contain "apporatory" (such
-- as ApporatoryFan) stay reserved for everyone.
create table private.username_owners (
  username text primary key check (username = lower(username)),
  user_id uuid,
  email text check (email = lower(email)),
  check (user_id is not null or email is not null)
);

insert into private.username_owners (username, user_id, email) values
  ('apporatory', '74a69da5-d09a-477c-be19-147a913c4fcb', 'teamapporatory@gmail.com');

create function private.owns_reserved_username(name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from private.username_owners o
    join auth.users u on u.id = (select auth.uid())
    where o.username = lower(name)
      and (o.user_id = u.id or (o.email = lower(u.email) and u.email_confirmed_at is not null))
  );
$$;

create or replace function public.username_problem(candidate text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  name text := btrim(coalesce(candidate, ''));
  plain text := regexp_replace(lower(name), '[0-9_]+', '', 'g');
begin
  if private.username_is_inappropriate(name) then
    return 'That username isn''t appropriate. Please choose another one.';
  end if;
  if name !~ '^[A-Za-z][A-Za-z0-9_]{2,19}$' then
    return 'Use 3 to 20 letters, numbers or underscores, starting with a letter.';
  end if;
  if (exists (select 1 from private.username_reserved r where r.word = plain)
      or plain like '%apporatory%' or plain like '%admin%')
     and not private.owns_reserved_username(name) then
    return 'That username is reserved. Please choose another one.';
  end if;
  if exists (select 1 from public.profiles p
             where lower(p.username) = lower(name) and p.id is distinct from (select auth.uid())) then
    return 'That username is already taken. Please choose another one.';
  end if;
  return null;
end $$;
revoke execute on function public.username_problem(text) from public, anon;
grant execute on function public.username_problem(text) to authenticated, service_role;

revoke execute on all functions in schema private from public, anon, authenticated;
