-- Personal learners choose their own username, and can change it later.
--
-- public.username_problem() is the single source of truth for the rules: the
-- onboarding and home pages call it for live feedback, and the profiles
-- trigger calls it before saving, so the page and the database always agree
-- and the word list lives only here.
--
-- Rules for a chosen username:
--   * 3 to 20 letters, numbers or underscores, starting with a letter;
--   * not reserved (admin, apporatory, support, teacher...);
--   * nothing inappropriate (swearing, slurs, sexual terms), including inside
--     longer names and common disguises;
--   * unique across the whole site ignoring case, card usernames included
--     (the existing unique index on lower(username) also guarantees this).
-- Class students' card usernames and the word-list picks for students without
-- a teacher are unchanged.

-- ----------------------------------------------------------- word lists --
-- match = 'anywhere': blocked even inside a longer name ("fuckhead").
-- match = 'whole':    blocked only as the whole name (with any trailing
--                     numbers), because the letters also turn up in innocent
--                     words ("class", "Dickens", "analysis", "titan").
create table private.username_terms (
  term text primary key check (term ~ '^[a-z]+$'),
  match text not null check (match in ('anywhere', 'whole'))
);

-- Innocent words that contain an 'anywhere' term. They are cut out of the
-- name before matching, so "Scunthorpe" passes but "ScunthorpeCunt" doesn't.
create table private.username_innocent (word text primary key check (word ~ '^[a-z]+$'));

create table private.username_reserved (word text primary key check (word ~ '^[a-z]+$'));

insert into private.username_terms (term, match) values
  -- swearing
  ('fuk', 'anywhere'), ('fuq', 'anywhere'), ('shit', 'anywhere'), ('cunt', 'anywhere'), ('bitch', 'anywhere'),
  ('bastard', 'anywhere'), ('bollock', 'anywhere'), ('wank', 'anywhere'), ('twat', 'anywhere'), ('piss', 'anywhere'),
  ('crap', 'anywhere'), ('damn', 'anywhere'), ('bullshit', 'anywhere'), ('motherf', 'anywhere'),
  ('asshole', 'anywhere'), ('arsehole', 'anywhere'), ('asshat', 'anywhere'), ('jackass', 'anywhere'), ('dumbass', 'anywhere'),
  ('dickhead', 'anywhere'), ('dickface', 'anywhere'), ('cockhead', 'anywhere'), ('cocksuck', 'anywhere'), ('prickface', 'anywhere'),
  ('douche', 'anywhere'), ('bellend', 'anywhere'), ('knob', 'whole'), ('knobhead', 'anywhere'),
  ('ass', 'whole'), ('arse', 'whole'), ('dick', 'whole'), ('dik', 'whole'), ('cock', 'whole'), ('prick', 'whole'),
  ('hell', 'whole'), ('bugger', 'whole'), ('sod', 'whole'), ('tosser', 'anywhere'), ('wanker', 'anywhere'),
  -- slurs and hate
  ('nigg', 'anywhere'), ('nigga', 'anywhere'), ('negro', 'anywhere'), ('fagg', 'anywhere'), ('fag', 'whole'),
  ('retard', 'anywhere'), ('spic', 'whole'), ('chink', 'anywhere'), ('kike', 'whole'), ('wetback', 'anywhere'),
  ('coon', 'whole'), ('tranny', 'anywhere'), ('dyke', 'whole'), ('homo', 'whole'), ('paki', 'whole'),
  ('gook', 'anywhere'), ('raghead', 'anywhere'), ('nazi', 'anywhere'), ('hitler', 'anywhere'), ('kkk', 'anywhere'),
  -- sexual terms
  ('porn', 'anywhere'), ('penis', 'anywhere'), ('vagina', 'anywhere'), ('pussy', 'anywhere'), ('slut', 'anywhere'),
  ('whore', 'anywhere'), ('sex', 'anywhere'), ('rape', 'anywhere'), ('rapist', 'anywhere'), ('dildo', 'anywhere'),
  ('horny', 'anywhere'), ('naked', 'anywhere'), ('jizz', 'anywhere'), ('blowjob', 'anywhere'), ('handjob', 'anywhere'),
  ('milf', 'anywhere'), ('hentai', 'anywhere'), ('xxx', 'anywhere'), ('orgasm', 'anywhere'), ('boob', 'anywhere'),
  ('cumshot', 'anywhere'), ('cumslut', 'anywhere'), ('clit', 'anywhere'), ('erotic', 'anywhere'), ('fetish', 'anywhere'),
  ('cum', 'whole'), ('tit', 'whole'), ('tits', 'whole'), ('titty', 'anywhere'), ('anal', 'whole'), ('anus', 'whole'),
  ('nude', 'whole'), ('nudes', 'whole'), ('boner', 'whole'), ('balls', 'whole'), ('testicle', 'anywhere'), ('nipple', 'anywhere'),
  ('hoe', 'whole'), ('thot', 'whole'), ('pimp', 'whole');

insert into private.username_innocent (word) values
  ('scunthorpe'), ('penistone'), ('shiitake'), ('shitake'), ('grape'), ('drape'), ('scrape'), ('trapeze'),
  ('therapist'), ('parapet'), ('sussex'), ('essex'), ('middlesex'), ('sextant'), ('sexton'), ('sextet'),
  ('scrap'), ('montenegro'), ('pissarro'), ('amsterdam'), ('rotterdam'), ('cockburn'), ('hancock'), ('peacock'),
  ('cocktail'), ('cockpit'), ('cockatoo'), ('cockatiel'), ('raccoon'), ('cocoon'), ('swank'), ('clitheroe'), ('fukuoka'), ('fukushima');

insert into private.username_reserved (word) values
  ('admin'), ('administrator'), ('apporatory'), ('teamapporatory'), ('support'), ('teacher'), ('teachers'),
  ('student'), ('students'), ('staff'), ('moderator'), ('mod'), ('mods'), ('root'), ('system'), ('official'),
  ('help'), ('helpdesk'), ('owner'), ('security'), ('contact'), ('info'), ('team'), ('everyone'),
  ('anonymous'), ('null'), ('undefined'), ('google'), ('supabase'), ('test');

-- -------------------------------------------------------- normalising --
-- Folds a name to plain letters so disguises compare equal: lower case,
-- 0/3/4/5/7/8/@/$/! read as o/e/a/s/t/b/a/s/i, separators dropped, "ph" read
-- as "f", and v/c/z read as u/k/s ("fvck", "kunt", "jizz"). Words and terms
-- go through the same folding, so the folding can't hide a match.
create function private.username_letters(raw text)
returns text language sql immutable set search_path = '' as $$
  select translate(
    replace(regexp_replace(translate(lower(raw), '034578@$!', 'oeastbasi'), '[^a-z]', '', 'g'), 'ph', 'f'),
    'vcz', 'uks');
$$;

-- A term as a pattern that also matches repeated letters ("fuuuuk").
create function private.username_term_pattern(term text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(private.username_letters(term), '(.)', '\1+', 'g');
$$;

create function private.username_is_inappropriate(raw text)
returns boolean language plpgsql stable set search_path = '' as $$
declare
  vowel text;
  one text;
  reading text;
  cut text;
  innocent text;
begin
  -- '*' can stand for any vowel ("f*ck") and '1' for i or l, so try each reading.
  foreach vowel in array array['a', 'e', 'i', 'o', 'u'] loop
    foreach one in array array['i', 'l'] loop
      reading := replace(replace(lower(raw), '*', vowel), '1', one);
      -- The whole name, with and without a trailing number: "Ass99", but also
      -- "a55" (where the digits are the disguise) and "a55_7".
      if exists (select 1 from private.username_terms t,
                   unnest(array[
                     private.username_letters(regexp_replace(replace(lower(raw), '*', vowel), '[0-9_]+$', '')),
                     private.username_letters(regexp_replace(reading, '[0-9_]+$', '')),
                     private.username_letters(regexp_replace(reading, '_[0-9_]*$', '')),
                     private.username_letters(reading)]) as whole
                 where t.match = 'whole' and whole ~ ('^' || private.username_term_pattern(t.term) || '$')) then
        return true;
      end if;
      cut := private.username_letters(reading);
      for innocent in select private.username_letters(word) from private.username_innocent loop
        cut := replace(cut, innocent, '');
      end loop;
      if exists (select 1 from private.username_terms t
                 where t.match = 'anywhere' and cut ~ private.username_term_pattern(t.term)) then
        return true;
      end if;
    end loop;
  end loop;
  return false;
end $$;

-- Null when the username can be used; otherwise the message to show.
create function public.username_problem(candidate text)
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
  if exists (select 1 from private.username_reserved r where r.word = plain)
     or plain like '%apporatory%' or plain like '%admin%' then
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

-- --------------------------------------------------------- the trigger --
-- Personal learners' usernames go through username_problem() and can be
-- changed by their owner; everyone else keeps the word-list rules, and only
-- Apporatory itself can change their username once set.
create or replace function private.check_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  trusted boolean := coalesce(current_setting('apporatory.trusted', true), '') = 'on'
                     or coalesce(auth.jwt() ->> 'role', 'service_role') = 'service_role';
  changed boolean;
  problem text;
begin
  if tg_op = 'UPDATE' and new.role is distinct from old.role then
    raise exception 'The account type can''t be changed.' using errcode = '42501';
  end if;
  changed := new.username is not null and (tg_op = 'INSERT' or new.username is distinct from old.username);
  if not changed then
    return new;
  end if;
  if new.role = 'personal' and not trusted then
    problem := public.username_problem(new.username);
    if problem is not null then
      raise exception '%', problem using errcode = '22023';
    end if;
    return new;
  end if;
  if tg_op = 'UPDATE' and old.username is not null and not trusted then
    raise exception 'Usernames can''t be changed here.' using errcode = '42501';
  end if;
  if not private.is_safe_username(new.username) then
    raise exception 'That username isn''t on Apporatory''s word lists.' using errcode = '22023';
  end if;
  return new;
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
