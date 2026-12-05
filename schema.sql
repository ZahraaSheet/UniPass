-- UniPass database setup. Paste this whole file into Supabase > SQL Editor > Run (once).

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text, university text, major text, phone text,
  member_code text unique default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz default now()
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  whish_ref text,
  status text not null default 'pending' check (status in ('pending','active','rejected')),
  starts_at timestamptz, ends_at timestamptz,
  created_at timestamptz default now()
);
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null, category text not null, offer text, description text,
  active boolean default true, created_at timestamptz default now()
);
create table public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  business text, contact text, phone text, category text, message text,
  created_at timestamptz default now()
);
create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id), partner_id uuid references public.partners(id),
  created_at timestamptz default now()
);

-- Create a profile for each new account; only LIU emails are allowed.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) not like '%@liu.edu.lb' and lower(new.email) not like '%.liu.edu.lb' then
    raise exception 'Only LIU university emails are allowed';
  end if;
  insert into public.profiles (id, name, university, major, phone)
  values (new.id, new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'university',
          new.raw_user_meta_data->>'major', new.raw_user_meta_data->>'phone');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- Offers: everyone sees the brand, only active members see the offer details.
create function public.get_offers() returns table (id uuid, name text, category text, offer text, description text)
language sql security definer stable set search_path = public as $$
  select p.id, p.name, p.category,
    case when exists (select 1 from subscriptions s where s.user_id = auth.uid() and s.status = 'active' and s.ends_at > now()) then p.offer end,
    case when exists (select 1 from subscriptions s where s.user_id = auth.uid() and s.status = 'active' and s.ends_at > now()) then p.description end
  from partners p where p.active order by p.created_at $$;

-- Partner verification: returns only the first name and validity, and logs the visit.
create function public.verify_member(p_code text, p_partner uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  select pr.id, split_part(pr.name, ' ', 1) as fname into r from profiles pr
   where pr.member_code = upper(trim(p_code))
     and exists (select 1 from subscriptions s where s.user_id = pr.id and s.status = 'active' and s.ends_at > now());
  if r.id is null then return json_build_object('valid', false); end if;
  if p_partner is not null then insert into redemptions (user_id, partner_id) values (r.id, p_partner); end if;
  return json_build_object('valid', true, 'name', r.fname);
end $$;
grant execute on function public.get_offers() to anon, authenticated;
grant execute on function public.verify_member(text, uuid) to anon, authenticated;

-- Row level security
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.partners enable row level security;
alter table public.partner_applications enable row level security;
alter table public.redemptions enable row level security;

create policy "own or admin profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own or admin subs" on public.subscriptions for select using (user_id = auth.uid() or public.is_admin());
create policy "student submits payment" on public.subscriptions for insert with check (user_id = auth.uid() and status = 'pending');
create policy "admin updates subs" on public.subscriptions for update using (public.is_admin());
create policy "admin manages partners" on public.partners for all using (public.is_admin()) with check (public.is_admin());
create policy "anyone applies" on public.partner_applications for insert with check (true);
create policy "admin reads applications" on public.partner_applications for select using (public.is_admin());
create policy "admin reads redemptions" on public.redemptions for select using (public.is_admin());

-- Placeholder partners (replace or hide them from the Admin page)
insert into public.partners (name, category, offer, description) values
 ('Bean & Co (sample)', 'cafes', '15% off all drinks', 'Show your pass at the counter.'),
 ('Saj Station (sample)', 'restaurants', '10% off your bill', 'Valid for dine-in and takeaway.'),
 ('Urban Thread (sample)', 'fashion', '20% off new arrivals', 'Not combined with other sales.'),
 ('FitZone (sample)', 'gyms', '25% off a semester plan', 'Ask at reception.'),
 ('Glow Studio (sample)', 'beauty', '15% off all services', 'Book ahead and mention UniPass.');
