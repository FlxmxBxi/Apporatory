-- Apporatory accounts and classes.
--
-- Who signs in how:
--   * Teachers and Personal use sign in with Google (Supabase Auth). A profile
--     can only be created by a Google-signed-in user (see "profiles: create own").
--   * Class students sign in with the username and password from their login
--     card. Their Auth accounts are made by the class-accounts Edge Function and
--     their card password is checked by student_login_attempt(), which pauses
--     the account after five wrong tries.
--
-- Card passwords are stored readable on purpose (Damian, 29 November 2026:
-- teachers can see every student's password at any time). Row-level security
-- lets only the teacher of that class read them, and nothing in the browser
-- can write them.

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ------------------------------------------------------------ word lists --
-- Usernames are an adjective plus an animal or science word ("BraveComet").
-- No word starts with I or O. Passwords are a nature word plus two digits
-- from 2-9; nature words never contain l or o, so no password has a capital
-- I, lowercase l, zero, O or one in it.

create table private.username_adjectives (word text primary key check (word ~ '^[A-HJ-NP-Z][a-z]+$'));
create table private.username_nouns (word text primary key check (word ~ '^[A-HJ-NP-Z][a-z]+$'));
create table private.password_words (word text primary key check (word ~ '^[A-HJ-NP-Z][a-km-np-z]+$'));
create table private.blocked_words (term text primary key check (term = lower(term) and length(term) >= 3));

insert into private.username_adjectives (word) values
  ('Agile'), ('Amber'), ('Atomic'), ('Azure'), ('Bold'), ('Bouncy'), ('Brave'), ('Breezy'), ('Bright'), ('Busy'),
  ('Calm'), ('Cheery'), ('Clever'), ('Cobalt'), ('Comic'), ('Cosmic'), ('Curious'), ('Daring'), ('Dazzling'), ('Eager'),
  ('Electric'), ('Epic'), ('Fancy'), ('Fizzy'), ('Fluffy'), ('Frosty'), ('Gentle'), ('Giant'), ('Glowing'), ('Golden'),
  ('Grand'), ('Groovy'), ('Handy'), ('Happy'), ('Heroic'), ('Jazzy'), ('Jolly'), ('Keen'), ('Kind'), ('Lively'),
  ('Lucky'), ('Lunar'), ('Magic'), ('Mega'), ('Merry'), ('Mighty'), ('Misty'), ('Neon'), ('Nifty'), ('Noble'),
  ('Peppy'), ('Perky'), ('Pixel'), ('Plucky'), ('Polar'), ('Proud'), ('Quick'), ('Quiet'), ('Radiant'), ('Rainbow'),
  ('Rapid'), ('Royal'), ('Silver'), ('Smart'), ('Snappy'), ('Snowy'), ('Solar'), ('Sonic'), ('Sparky'), ('Speedy'),
  ('Spry'), ('Starry'), ('Steady'), ('Stellar'), ('Sunny'), ('Super'), ('Swift'), ('Tidy'), ('Turbo'), ('Ultra'),
  ('Velvet'), ('Vivid'), ('Wise'), ('Witty'), ('Wonder'), ('Zany'), ('Zesty'), ('Zippy');

insert into private.username_nouns (word) values
  ('Atom'), ('Aurora'), ('Badger'), ('Beaver'), ('Bison'), ('Breeze'), ('Camel'), ('Cheetah'), ('Comet'), ('Cosmos'),
  ('Crystal'), ('Delta'), ('Dingo'), ('Dolphin'), ('Eagle'), ('Eclipse'), ('Ember'), ('Equinox'), ('Falcon'), ('Fossil'),
  ('Fox'), ('Galaxy'), ('Gamma'), ('Gecko'), ('Geyser'), ('Glacier'), ('Hawk'), ('Helix'), ('Heron'), ('Hertz'),
  ('Jaguar'), ('Joule'), ('Kelvin'), ('Kiwi'), ('Koala'), ('Laser'), ('Lemur'), ('Llama'), ('Lynx'), ('Magnet'),
  ('Meteor'), ('Moose'), ('Narwhal'), ('Nebula'), ('Neutron'), ('Newton'), ('Nova'), ('Panda'), ('Parrot'), ('Penguin'),
  ('Photon'), ('Planet'), ('Prism'), ('Proton'), ('Puffin'), ('Pulsar'), ('Quark'), ('Quasar'), ('Quokka'), ('Rabbit'),
  ('Radar'), ('Robin'), ('Rocket'), ('Salmon'), ('Seal'), ('Sigma'), ('Spark'), ('Summit'), ('Swan'), ('Tesla'),
  ('Theta'), ('Tiger'), ('Toucan'), ('Turtle'), ('Vector'), ('Volt'), ('Walrus'), ('Watt'), ('Wombat'), ('Yak'),
  ('Zebra'), ('Zenith');

insert into private.password_words (word) values
  ('Aspen'), ('Berry'), ('Birch'), ('Breeze'), ('Cactus'), ('Cedar'), ('Cherry'), ('Cress'), ('Daisy'), ('Dune'),
  ('Ember'), ('Fern'), ('Fig'), ('Garden'), ('Grass'), ('Harvest'), ('Heath'), ('Hive'), ('Jasper'), ('Juniper'),
  ('Kiwi'), ('Marsh'), ('Mint'), ('Nectar'), ('Peach'), ('Pine'), ('Prairie'), ('Quartz'), ('Rain'), ('Rapids'),
  ('Raven'), ('Reed'), ('Ridge'), ('River'), ('Rush'), ('Sage'), ('Sand'), ('Seed'), ('Sprig'), ('Spruce'),
  ('Stream'), ('Summit'), ('Sunny'), ('Taiga'), ('Thyme'), ('Tide'), ('Tundra'), ('Vine'), ('Water'), ('Wave'),
  ('Wheat'), ('Wren'), ('Zephyr');

-- Rude, violent, scary or unkind words, matched anywhere in the lowercased
-- username so that two harmless words can't spell one together.
insert into private.blocked_words (term) values
  ('anal'), ('arse'), ('ass'), ('bastard'), ('beer'), ('bitch'), ('blood'), ('bomb'), ('boob'), ('butt'),
  ('cock'), ('corpse'), ('crap'), ('cum'), ('cunt'), ('damn'), ('dead'), ('demon'), ('devil'), ('dick'),
  ('dork'), ('drug'), ('drunk'), ('dumb'), ('evil'), ('fag'), ('fart'), ('fat'), ('fuck'), ('gay'),
  ('gore'), ('gun'), ('hate'), ('hell'), ('hoe'), ('hurt'), ('idiot'), ('kill'), ('loser'), ('murder'),
  ('nazi'), ('nig'), ('pain'), ('penis'), ('piss'), ('poison'), ('poop'), ('porn'), ('puke'), ('rape'),
  ('retard'), ('sad'), ('sadis'), ('satan'), ('scary'), ('sex'), ('shit'), ('shoot'), ('skull'), ('slut'),
  ('stab'), ('stupid'), ('suicide'), ('tit'), ('toxic'), ('turd'), ('ugly'), ('vomit'), ('war'), ('weapon'),
  ('weed'), ('whore'), ('wine'), ('zombie');

create function private.random_int(max_exclusive int)
returns int language sql volatile set search_path = '' as $$
  select (('x' || lpad(encode(extensions.gen_random_bytes(4), 'hex'), 16, '0'))::bit(64)::bigint % max_exclusive)::int;
$$;

create function private.is_blocked(name text)
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from private.blocked_words b where position(b.term in lower(name)) > 0);
$$;

-- A username is safe when it is one adjective plus one noun from the lists,
-- optionally followed by two or three digits from 2-9, and spells nothing on
-- the blocklist.
create function private.is_safe_username(name text)
returns boolean language sql stable set search_path = '' as $$
  select name ~ '^[A-Za-z]+([2-9]{2,3})?$'
     and not private.is_blocked(name)
     and exists (
       select 1 from private.username_adjectives a, private.username_nouns n
       where regexp_replace(name, '[2-9]+$', '') = a.word || n.word
     );
$$;

create function private.new_password()
returns text language sql volatile set search_path = '' as $$
  select (select word from private.password_words order by pg_catalog.gen_random_uuid() limit 1)
      || (2 + private.random_int(8))::text || (2 + private.random_int(8))::text;
$$;

-- ---------------------------------------------------------------- profiles --
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('personal', 'teacher', 'student')),
  username text check (username is null or char_length(username) <= 40),
  display_name text check (display_name is null or char_length(display_name) <= 80),
  curriculum text check (curriculum in ('ib', 'uk', 'us', 'other')),
  level text check (level in ('g1','g2','g3','g4','g5','g6','g7','g8','g9','g10','g11','g12','c1','c2')),
  teaches_grades text[] not null default '{}',
  teaches_subjects text[] not null default '{}',
  first_subject text check (first_subject in ('maths', 'physics', 'chemistry', 'biology')),
  onboarded_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index profiles_username_key on public.profiles (lower(username));

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

-- Only someone signed in with Google can make a profile themselves; class
-- student profiles are made by the class-accounts Edge Function.
create policy "profiles: create own" on public.profiles
  for insert to authenticated
  with check (
    (select auth.uid()) = id
    and coalesce((select auth.jwt()) -> 'app_metadata' -> 'providers', '[]'::jsonb) ? 'google'
  );

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, role, username, display_name, curriculum, level, teaches_grades, teaches_subjects, first_subject, onboarded_at)
  on public.profiles to authenticated;
grant update (username, display_name, curriculum, level, teaches_grades, teaches_subjects, first_subject, onboarded_at)
  on public.profiles to authenticated;

-- The account type never changes, a username is checked against the word
-- lists and blocklist, and once set only Apporatory itself can change it.
-- "Trusted" means the Edge Functions (service role), direct SQL, or one of
-- the roster functions below, which set apporatory.trusted for their own
-- transaction only.
create function private.check_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  trusted boolean := coalesce(current_setting('apporatory.trusted', true), '') = 'on'
                     or coalesce(auth.jwt() ->> 'role', 'service_role') = 'service_role';
begin
  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role then
      raise exception 'The account type can''t be changed.' using errcode = '42501';
    end if;
    if old.username is not null and new.username is distinct from old.username and not trusted then
      raise exception 'Usernames can''t be changed here.' using errcode = '42501';
    end if;
  end if;
  if new.username is not null and (tg_op = 'INSERT' or new.username is distinct from old.username)
     and not private.is_safe_username(new.username) then
    raise exception 'That username isn''t on Apporatory''s word lists.' using errcode = '22023';
  end if;
  return new;
end $$;

create trigger profiles_check before insert or update on public.profiles
  for each row execute function private.check_profile();

create function private.username_taken(name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where lower(p.username) = lower(name));
$$;

-- One new, free, safe username. A number is added only when the plain pair
-- keeps coming up taken.
create function private.new_username()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  candidate text;
  tries int := 0;
begin
  loop
    tries := tries + 1;
    select a.word || n.word into candidate
    from (select word from private.username_adjectives order by pg_catalog.gen_random_uuid() limit 1) a,
         (select word from private.username_nouns order by pg_catalog.gen_random_uuid() limit 1) n;
    if tries > 20 then
      candidate := candidate || (2 + private.random_int(8))::text || (2 + private.random_int(8))::text;
    end if;
    if not private.is_blocked(candidate) and not private.username_taken(candidate) then
      return candidate;
    end if;
  end loop;
end $$;

-- Five safe, free usernames to choose from, for Personal use and students
-- without a teacher.
create function public.suggest_usernames(how_many int default 5)
returns setof text language plpgsql volatile security definer set search_path = '' as $$
declare
  i int;
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  for i in 1 .. least(greatest(how_many, 1), 12) loop
    return next private.new_username();
  end loop;
end $$;
revoke execute on function public.suggest_usernames(int) from public, anon;
grant execute on function public.suggest_usernames(int) to authenticated;

-- ----------------------------------------------------------------- classes --
-- Class IDs: six characters from upper and lower case letters and digits,
-- without I, l, 0, O, o or 1. Every ID ever handed out is kept in
-- private.used_class_codes, so no two classes share one and none is reused,
-- even after a class is deleted.
create table private.used_class_codes (
  code text primary key,
  used_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  code text not null unique check (code ~ '^[A-HJ-NP-Za-km-np-z2-9]{6}$'),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  grade text check (grade in ('g1','g2','g3','g4','g5','g6','g7','g8','g9','g10','g11','g12','c1','c2')),
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create index classes_teacher_id_idx on public.classes (teacher_id);

create function private.assign_class_code()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  candidate text;
  i int;
begin
  loop
    candidate := '';
    for i in 1 .. 6 loop
      candidate := candidate || substr(alphabet, 1 + private.random_int(length(alphabet)), 1);
    end loop;
    insert into private.used_class_codes (code) values (candidate) on conflict do nothing;
    if found then
      new.code := candidate;
      return new;
    end if;
  end loop;
end $$;

create trigger classes_assign_code before insert on public.classes
  for each row execute function private.assign_class_code();

alter table public.classes enable row level security;

create policy "classes: teacher reads own" on public.classes
  for select to authenticated
  using ((select auth.uid()) = teacher_id);

create policy "classes: teacher creates" on public.classes
  for insert to authenticated
  with check (
    (select auth.uid()) = teacher_id
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'teacher')
  );

create policy "classes: teacher updates own" on public.classes
  for update to authenticated
  using ((select auth.uid()) = teacher_id)
  with check ((select auth.uid()) = teacher_id);

revoke all on public.classes from anon, authenticated;
grant select on public.classes to authenticated;
grant insert (name, grade) on public.classes to authenticated;
grant update (name, grade, archived_at) on public.classes to authenticated;

-- ---------------------------------------------------------- class students --
-- One row per student on a roster. The username and card password are
-- written only by Apporatory (the class-accounts Edge Function and the
-- functions below); the teacher of the class can read them at any time.
create table public.class_students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  user_id uuid unique references auth.users (id) on delete set null,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  theme text check (theme in ('light', 'dark', 'red-green', 'blue-yellow', 'greyscale', 'high-contrast')),
  username text,
  password text,
  failed_tries int not null default 0,
  paused_until timestamptz,
  created_at timestamptz not null default now()
);
create index class_students_class_id_idx on public.class_students (class_id);

create function private.limit_class_size()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.class_students where class_id = new.class_id) >= 300 then
    raise exception 'A class can have up to 300 students.' using errcode = '23514';
  end if;
  return new;
end $$;

create trigger class_students_limit before insert on public.class_students
  for each row execute function private.limit_class_size();

alter table public.class_students enable row level security;

create policy "class students: teacher reads" on public.class_students
  for select to authenticated
  using (exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = (select auth.uid())));

create policy "class students: teacher adds" on public.class_students
  for insert to authenticated
  with check (exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = (select auth.uid())));

create policy "class students: teacher edits" on public.class_students
  for update to authenticated
  using (exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = (select auth.uid())))
  with check (exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = (select auth.uid())));

revoke all on public.class_students from anon, authenticated;
grant select on public.class_students to authenticated;
grant insert (class_id, display_name, theme) on public.class_students to authenticated;
grant update (display_name, theme) on public.class_students to authenticated;

-- --------------------------------------------------- teacher roster actions --
create function private.teaches_student(student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.class_students s join public.classes c on c.id = s.class_id
    where s.id = student_id and c.teacher_id = (select auth.uid())
  );
$$;

-- One-click Reset: a new card password, and any login pause lifted.
create function public.reset_student_password(student_id uuid)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  fresh text := private.new_password();
begin
  if not private.teaches_student(student_id) then
    raise exception 'Only this class''s teacher can do that.' using errcode = '42501';
  end if;
  update public.class_students
     set password = fresh, failed_tries = 0, paused_until = null
   where id = student_id and user_id is not null;
  if not found then
    raise exception 'This student has no login yet.' using errcode = 'P0002';
  end if;
  return fresh;
end $$;

create function public.new_student_username(student_id uuid)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  fresh text;
  uid uuid;
begin
  if not private.teaches_student(student_id) then
    raise exception 'Only this class''s teacher can do that.' using errcode = '42501';
  end if;
  select user_id into uid from public.class_students where id = student_id;
  if uid is null then
    raise exception 'This student has no login yet.' using errcode = 'P0002';
  end if;
  perform set_config('apporatory.trusted', 'on', true);
  loop
    fresh := private.new_username();
    begin
      update public.profiles set username = fresh where id = uid;
      exit;
    exception when unique_violation then
      -- someone took it a moment ago; pick another
    end;
  end loop;
  update public.class_students set username = fresh where id = student_id;
  return fresh;
end $$;

revoke execute on function public.reset_student_password(uuid) from public, anon;
revoke execute on function public.new_student_username(uuid) from public, anon;
grant execute on function public.reset_student_password(uuid) to authenticated;
grant execute on function public.new_student_username(uuid) to authenticated;

-- ------------------------------------------- used by the Edge Functions only --
-- Gives a roster row its username, card password and student profile, once
-- class-accounts has made its Auth account.
create function public.attach_student_account(student_id uuid, account_id uuid)
returns table (username text, password text)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  fresh_name text;
  fresh_pass text := private.new_password();
  class_grade text;
begin
  select c.grade into class_grade
  from public.class_students s join public.classes c on c.id = s.class_id
  where s.id = student_id and s.user_id is null
  for update of s;
  if not found then
    raise exception 'That roster row is missing or already has a login.' using errcode = 'P0002';
  end if;
  loop
    fresh_name := private.new_username();
    begin
      insert into public.profiles (id, role, username, level) values (account_id, 'student', fresh_name, class_grade);
      exit;
    exception when unique_violation then
    end;
  end loop;
  update public.class_students s
     set user_id = account_id, username = fresh_name, password = fresh_pass, failed_tries = 0, paused_until = null
   where s.id = student_id;
  return query select fresh_name, fresh_pass;
end $$;

-- Login guard for class students. Checks the card password, counts wrong
-- tries per student and per network address, and pauses a student's logins
-- for five minutes after five wrong tries in a row. An unknown username and a
-- wrong password get the same answer, so usernames can't be fished for.
create table private.login_ip_guard (
  ip text primary key,
  failures int not null default 0,
  window_start timestamptz not null default now()
);

create function public.student_login_attempt(login_username text, login_password text, client_ip text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  max_tries constant int := 5;
  pause_for constant interval := interval '5 minutes';
  ip_limit constant int := 40;
  ip_window constant interval := interval '15 minutes';
  ip_key text := coalesce(nullif(client_ip, ''), 'unknown');
  guard private.login_ip_guard;
  s record;
  known boolean;
  tries int;
begin
  select * into guard from private.login_ip_guard where ip = ip_key for update;
  if found and guard.window_start > now() - ip_window and guard.failures >= ip_limit then
    return jsonb_build_object('ok', false, 'reason', 'slow-down',
      'retry_after', ceil(extract(epoch from guard.window_start + ip_window - now())));
  end if;

  select cs.id, cs.user_id, cs.password, cs.failed_tries, cs.paused_until, cs.theme,
         c.name as class_name, c.code as class_code, c.grade as class_grade, p.username
    into s
    from public.profiles p
    join public.class_students cs on cs.user_id = p.id
    join public.classes c on c.id = cs.class_id
   where lower(p.username) = lower(btrim(login_username)) and c.archived_at is null
   limit 1
   for update of cs;
  known := found;

  if known and s.paused_until is not null and s.paused_until > now() then
    return jsonb_build_object('ok', false, 'reason', 'paused',
      'retry_after', ceil(extract(epoch from s.paused_until - now())));
  end if;

  if known and lower(s.password) = lower(btrim(login_password)) then
    update public.class_students set failed_tries = 0, paused_until = null where id = s.id;
    return jsonb_build_object('ok', true, 'user_id', s.user_id, 'username', s.username, 'theme', s.theme,
      'class_name', s.class_name, 'class_code', s.class_code, 'class_grade', s.class_grade);
  end if;

  insert into private.login_ip_guard as g (ip, failures, window_start) values (ip_key, 1, now())
  on conflict (ip) do update set
    failures = case when g.window_start > now() - ip_window then g.failures + 1 else 1 end,
    window_start = case when g.window_start > now() - ip_window then g.window_start else now() end;

  if not known then
    return jsonb_build_object('ok', false, 'reason', 'wrong');
  end if;

  tries := s.failed_tries + 1;
  if tries >= max_tries then
    update public.class_students set failed_tries = 0, paused_until = now() + pause_for where id = s.id;
    return jsonb_build_object('ok', false, 'reason', 'paused', 'retry_after', extract(epoch from pause_for));
  end if;
  update public.class_students set failed_tries = tries where id = s.id;
  return jsonb_build_object('ok', false, 'reason', 'wrong', 'tries_left', max_tries - tries);
end $$;

revoke execute on function public.attach_student_account(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.student_login_attempt(text, text, text) from public, anon, authenticated;
grant execute on function public.attach_student_account(uuid, uuid) to service_role;
grant execute on function public.student_login_attempt(text, text, text) to service_role;

-- The signed-in student's classes, without anyone's password.
create function public.my_classes()
returns table (name text, code text, grade text)
language sql stable security definer set search_path = '' as $$
  select c.name, c.code, c.grade
  from public.class_students s join public.classes c on c.id = s.class_id
  where s.user_id = (select auth.uid()) and c.archived_at is null
  order by c.created_at;
$$;
revoke execute on function public.my_classes() from public, anon;
grant execute on function public.my_classes() to authenticated;

-- Private helpers are reached only through the functions above.
revoke execute on all functions in schema private from public, anon, authenticated;
