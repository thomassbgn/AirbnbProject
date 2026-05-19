-- Extensions
create extension if not exists pgcrypto;

-- ============================
-- ENUMS
-- ============================

do $$
begin
  if not exists (select 1 from pg_type where typname = 'reservation_status') then
    create type reservation_status as enum (
      'pending',
      'confirmed',
      'cancelled',
      'completed'
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'reservation_source') then
    create type reservation_source as enum (
      'Airbnb',
      'Booking',
      'Direct'
    );
  end if;
end $$;

-- ============================
-- UPDATED_AT TRIGGER
-- ============================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================
-- PROPERTIES
-- ============================

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null references auth.users(id) on delete cascade,

  name text not null,
  city text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_user_id
on public.properties(user_id);

drop trigger if exists trg_properties_updated_at on public.properties;

create trigger trg_properties_updated_at
before update on public.properties
for each row
execute function public.set_updated_at();

-- ============================
-- PROPERTY SETTINGS
-- ============================

create table if not exists public.property_settings (
  id uuid primary key default gen_random_uuid(),

  property_id uuid not null unique references public.properties(id) on delete cascade,

  base_price numeric(10,2) not null default 80 check (base_price >= 0),
  total_investment numeric(12,2) check (total_investment >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_property_settings_updated_at on public.property_settings;

create trigger trg_property_settings_updated_at
before update on public.property_settings
for each row
execute function public.set_updated_at();

-- ============================
-- RESERVATIONS
-- ============================

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),

  property_id uuid not null references public.properties(id) on delete cascade,

  checkin_date date not null,
  checkout_date date not null,

  nights int generated always as (
    greatest(checkout_date - checkin_date, 0)
  ) stored,

  price_per_night numeric(10,2) not null check (price_per_night >= 0),
  gross_amount numeric(10,2) not null check (gross_amount >= 0),

  airbnb_fees numeric(10,2) not null default 0 check (airbnb_fees >= 0),
  cleaning_fees numeric(10,2) not null default 0 check (cleaning_fees >= 0),

  net_revenue numeric(10,2) generated always as (
    gross_amount - airbnb_fees - cleaning_fees
  ) stored,

  guest_name text,
  source reservation_source not null default 'Airbnb',
  status reservation_status not null default 'confirmed',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint reservations_dates_check check (checkout_date > checkin_date)
);

create index if not exists idx_reservations_property_id
on public.reservations(property_id);

create index if not exists idx_reservations_dates
on public.reservations(checkin_date, checkout_date);

drop trigger if exists trg_reservations_updated_at on public.reservations;

create trigger trg_reservations_updated_at
before update on public.reservations
for each row
execute function public.set_updated_at();

-- ============================
-- VARIABLE EXPENSES
-- ============================

create table if not exists public.variable_expenses (
  id uuid primary key default gen_random_uuid(),

  reservation_id uuid not null references public.reservations(id) on delete cascade,

  label text not null,
  amount numeric(10,2) not null check (amount >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_variable_expenses_reservation_id
on public.variable_expenses(reservation_id);

drop trigger if exists trg_variable_expenses_updated_at on public.variable_expenses;

create trigger trg_variable_expenses_updated_at
before update on public.variable_expenses
for each row
execute function public.set_updated_at();

-- ============================
-- FIXED EXPENSES
-- ============================

create table if not exists public.fixed_expenses (
  id uuid primary key default gen_random_uuid(),

  property_id uuid not null references public.properties(id) on delete cascade,

  year int not null check (year >= 2000),
  month int not null check (month between 1 and 12),

  label text not null,
  amount numeric(10,2) not null check (amount >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (property_id, year, month, label)
);

create index if not exists idx_fixed_expenses_property_period
on public.fixed_expenses(property_id, year, month);

drop trigger if exists trg_fixed_expenses_updated_at on public.fixed_expenses;

create trigger trg_fixed_expenses_updated_at
before update on public.fixed_expenses
for each row
execute function public.set_updated_at();

-- ============================
-- DEPRECIATIONS
-- ============================

create table if not exists public.depreciations (
  id uuid primary key default gen_random_uuid(),

  property_id uuid not null references public.properties(id) on delete cascade,

  category text not null,
  value numeric(12,2) not null check (value >= 0),
  years int not null check (years > 0),

  annual_amount numeric(12,2) generated always as (
    value / years
  ) stored,

  monthly_amount numeric(12,2) generated always as (
    value / years / 12
  ) stored,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_depreciations_property_id
on public.depreciations(property_id);

drop trigger if exists trg_depreciations_updated_at on public.depreciations;

create trigger trg_depreciations_updated_at
before update on public.depreciations
for each row
execute function public.set_updated_at();

-- ============================
-- DASHBOARD CACHE
-- ============================

create table if not exists public.dashboard_cache (
  id uuid primary key default gen_random_uuid(),

  property_id uuid not null references public.properties(id) on delete cascade,

  year int not null check (year >= 2000),
  month int not null check (month between 1 and 12),

  total_nights int check (total_nights >= 0),
  booked_nights int check (booked_nights >= 0),

  occupancy_rate numeric(5,2) check (occupancy_rate between 0 and 100),

  monthly_gross_revenue numeric(12,2),
  monthly_net_cashflow numeric(12,2),
  revpar numeric(10,2),
  taxable_result_estimate numeric(12,2),

  airbnb_health_score text check (
    airbnb_health_score in ('green', 'orange', 'red')
  ),

  days_without_booking int check (days_without_booking >= 0),
  suggested_price numeric(10,2) check (suggested_price >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (property_id, year, month)
);

create index if not exists idx_dashboard_cache_property_period
on public.dashboard_cache(property_id, year, month);

drop trigger if exists trg_dashboard_cache_updated_at on public.dashboard_cache;

create trigger trg_dashboard_cache_updated_at
before update on public.dashboard_cache
for each row
execute function public.set_updated_at();

-- ============================
-- RLS
-- ============================

alter table public.properties enable row level security;
alter table public.property_settings enable row level security;
alter table public.reservations enable row level security;
alter table public.variable_expenses enable row level security;
alter table public.fixed_expenses enable row level security;
alter table public.depreciations enable row level security;
alter table public.dashboard_cache enable row level security;

-- PROPERTIES
create policy "Users can manage their own properties"
on public.properties
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- PROPERTY SETTINGS
create policy "Users can manage settings for their properties"
on public.property_settings
for all
using (
  exists (
    select 1
    from public.properties p
    where p.id = property_settings.property_id
    and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.properties p
    where p.id = property_settings.property_id
    and p.user_id = auth.uid()
  )
);

-- RESERVATIONS
create policy "Users can manage reservations for their properties"
on public.reservations
for all
using (
  exists (
    select 1
    from public.properties p
    where p.id = reservations.property_id
    and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.properties p
    where p.id = reservations.property_id
    and p.user_id = auth.uid()
  )
);

-- VARIABLE EXPENSES
create policy "Users can manage variable expenses for their reservations"
on public.variable_expenses
for all
using (
  exists (
    select 1
    from public.reservations r
    join public.properties p on p.id = r.property_id
    where r.id = variable_expenses.reservation_id
    and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.reservations r
    join public.properties p on p.id = r.property_id
    where r.id = variable_expenses.reservation_id
    and p.user_id = auth.uid()
  )
);

-- FIXED EXPENSES
create policy "Users can manage fixed expenses for their properties"
on public.fixed_expenses
for all
using (
  exists (
    select 1
    from public.properties p
    where p.id = fixed_expenses.property_id
    and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.properties p
    where p.id = fixed_expenses.property_id
    and p.user_id = auth.uid()
  )
);

-- DEPRECIATIONS
create policy "Users can manage depreciations for their properties"
on public.depreciations
for all
using (
  exists (
    select 1
    from public.properties p
    where p.id = depreciations.property_id
    and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.properties p
    where p.id = depreciations.property_id
    and p.user_id = auth.uid()
  )
);

-- DASHBOARD CACHE
create policy "Users can manage dashboard cache for their properties"
on public.dashboard_cache
for all
using (
  exists (
    select 1
    from public.properties p
    where p.id = dashboard_cache.property_id
    and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.properties p
    where p.id = dashboard_cache.property_id
    and p.user_id = auth.uid()
  )
);