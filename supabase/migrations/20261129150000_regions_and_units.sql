-- Region and units: which measurement units and money every question uses.
--
-- Everyone picks a region during onboarding and can change it later on the
-- Settings page. A region fills in five settings: length, mass, capacity,
-- temperature and currency. "custom" lets the learner pick each of the five
-- themselves, so only then are the unit_* and currency columns stored.
--
-- Class students get their class's region, which the teacher sets when making
-- the class (it starts as the teacher's own region) and can change on the
-- class page. A class student's own region stays empty ("same as my class")
-- until they pick a different one in Settings.
--
-- The region list here must match js/regions.js.

alter table public.profiles
  add column region text check (region in (
    'us', 'ca', 'mx', 'uk', 'eu', 'au', 'nz', 'in', 'sg', 'my', 'ph', 'cn', 'hk', 'jp', 'kr', 'ae', 'za', 'ng', 'ke',
    'intl', 'custom')),
  add column unit_length text check (unit_length in ('metric', 'imperial')),
  add column unit_mass text check (unit_mass in ('metric', 'imperial')),
  add column unit_capacity text check (unit_capacity in ('metric', 'us', 'imperial')),
  add column unit_temperature text check (unit_temperature in ('c', 'f')),
  add column currency text check (currency in (
    'USD', 'CAD', 'MXN', 'GBP', 'EUR', 'AUD', 'NZD', 'INR', 'SGD', 'MYR', 'PHP', 'CNY', 'HKD', 'JPY', 'KRW', 'AED',
    'ZAR', 'NGN', 'KES')),
  add constraint profiles_custom_units check (
    case when region = 'custom'
      then unit_length is not null and unit_mass is not null and unit_capacity is not null
           and unit_temperature is not null and currency is not null
      else unit_length is null and unit_mass is null and unit_capacity is null
           and unit_temperature is null and currency is null
    end);

grant insert (region, unit_length, unit_mass, unit_capacity, unit_temperature, currency)
  on public.profiles to authenticated;
grant update (region, unit_length, unit_mass, unit_capacity, unit_temperature, currency)
  on public.profiles to authenticated;

-- Classes use one of the named regions, never custom.
alter table public.classes
  add column region text check (region in (
    'us', 'ca', 'mx', 'uk', 'eu', 'au', 'nz', 'in', 'sg', 'my', 'ph', 'cn', 'hk', 'jp', 'kr', 'ae', 'za', 'ng', 'ke',
    'intl'));

grant insert (region) on public.classes to authenticated;
grant update (region) on public.classes to authenticated;

-- The signed-in class student's class region, or null for anyone who isn't
-- on a roster (or whose class has no region yet).
create function public.my_class_region()
returns text
language sql stable security definer set search_path = '' as $$
  select c.region
  from public.class_students s
  join public.classes c on c.id = s.class_id
  where s.user_id = (select auth.uid()) and c.archived_at is null and c.region is not null
  order by s.created_at desc
  limit 1;
$$;
revoke execute on function public.my_class_region() from public, anon;
grant execute on function public.my_class_region() to authenticated;
