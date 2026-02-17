-- Ridegrid schema (draft)

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Enums
create type public.user_role as enum ('renter', 'host', 'admin');
create type public.vehicle_status as enum ('draft', 'pending', 'active', 'inactive');
create type public.booking_status as enum ('requested', 'approved', 'declined', 'active', 'completed', 'cancelled');
create type public.policy_tier as enum ('silver', 'gold', 'platinum');
create type public.message_status as enum ('sent', 'read');
create type public.payout_status as enum ('pending', 'in_transit', 'paid', 'failed');

-- Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'renter',
  full_name text,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Host verification / driver license
create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  license_number text not null,
  document_path text,
  verified boolean not null default false,
  status text not null default 'pending',
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

-- Notification preferences
create table public.profile_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  notify_email boolean not null default true,
  notify_trip boolean not null default true,
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Vehicles
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  make text not null,
  model text not null,
  year int not null,
  status public.vehicle_status not null default 'draft',
  location_city text not null,
  location_state text not null,
  location_lat double precision,
  location_lng double precision,
  daily_rate_cents int not null,
  description text,
  seats int,
  transmission text,
  fuel_type text,
  mileage_limit int,
  instant_book boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Availability blocks
create table public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  start_at timestamptz not null,
  end_at timestamptz not null,
  reason text,
  created_at timestamptz not null default now()
);

-- Booking policies
create table public.booking_policies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier public.policy_tier not null,
  description text not null,
  price_multiplier numeric(5,2) not null default 1.00,
  non_refundable boolean not null default true,
  created_at timestamptz not null default now()
);

-- Bookings
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  renter_id uuid not null references public.profiles(id) on delete cascade,
  host_id uuid not null references public.profiles(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  policy_id uuid references public.booking_policies(id),
  status public.booking_status not null default 'requested',
  start_at timestamptz not null,
  end_at timestamptz not null,
  subtotal_cents int not null,
  service_fee_cents int not null default 0,
  total_cents int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Conversations / messages
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade,
  host_id uuid not null references public.profiles(id) on delete cascade,
  renter_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  status public.message_status not null default 'sent',
  created_at timestamptz not null default now()
);

-- Reviews (allowed after booking completed)
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (booking_id, reviewer_id)
);

-- Rating summary
create table public.vehicle_rating_summary (
  vehicle_id uuid primary key references public.vehicles(id) on delete cascade,
  avg_rating numeric(3,2) not null default 0,
  rating_count int not null default 0,
  updated_at timestamptz not null default now()
);

-- Payouts
create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount_cents int not null,
  status public.payout_status not null default 'pending',
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Payout methods (Stripe Connect placeholder)
create table public.payout_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null,
  status text not null default 'pending',
  external_id text,
  last4 text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Notification delivery logs
create table public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  channel text not null,
  destination text,
  template text,
  provider text,
  status text not null default 'queued',
  error text,
  external_id text,
  created_at timestamptz not null default now()
);

-- Analytics events
create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- Basic indexes
create index if not exists idx_vehicles_host on public.vehicles(host_id);
create index if not exists idx_vehicles_location on public.vehicles(location_city, location_state);
create index if not exists idx_bookings_vehicle on public.bookings(vehicle_id);
create index if not exists idx_bookings_renter on public.bookings(renter_id);
create index if not exists idx_messages_conversation on public.messages(conversation_id);
create index if not exists idx_bookings_vehicle_dates on public.bookings(vehicle_id, start_at, end_at, status);
create index if not exists idx_blocks_vehicle_dates on public.availability_blocks(vehicle_id, start_at, end_at);

-- RPC: search available vehicles with filters + pagination
create or replace function public.search_available_vehicles(
  start_at timestamptz,
  end_at timestamptz,
  location text default null,
  price_min int default null,
  price_max int default null,
  seats int default null,
  transmission text default null,
  fuel_type text default null,
  mileage_min int default null,
  mileage_max int default null,
  rating_min numeric default null,
  sort text default 'newest',
  page int default 1,
  page_size int default 24
)
returns table (
  id uuid,
  title text,
  location_city text,
  location_state text,
  daily_rate_cents int,
  mileage_limit int,
  transmission text,
  fuel_type text
)
language sql
stable
as $$
  with base as (
    select v.*
    from public.vehicles v
    left join public.vehicle_rating_summary rs on rs.vehicle_id = v.id
    where v.status = 'active'
      and not exists (
        select 1
        from public.bookings b
        where b.vehicle_id = v.id
          and b.status in ('approved', 'active', 'completed')
          and b.start_at < end_at
          and b.end_at > start_at
      )
      and not exists (
        select 1
        from public.availability_blocks ab
        where ab.vehicle_id = v.id
          and ab.start_at < end_at
          and ab.end_at > start_at
      )
      and (location is null or v.location_city ilike '%' || location || '%' or v.location_state ilike '%' || location || '%')
      and (price_min is null or v.daily_rate_cents >= price_min)
      and (price_max is null or v.daily_rate_cents <= price_max)
      and (seats is null or v.seats = seats)
      and (transmission is null or v.transmission = transmission)
      and (fuel_type is null or v.fuel_type = fuel_type)
      and (mileage_min is null or v.mileage_limit >= mileage_min)
      and (mileage_max is null or v.mileage_limit <= mileage_max)
      and (rating_min is null or coalesce(rs.avg_rating, 0) >= rating_min)
  )
  select id, title, location_city, location_state, daily_rate_cents, mileage_limit, transmission, fuel_type
  from base
  order by
    case when sort = 'price_asc' then daily_rate_cents end asc,
    case when sort = 'price_desc' then daily_rate_cents end desc,
    case when sort = 'newest' then created_at end desc
  limit page_size
  offset greatest(page - 1, 0) * page_size;
$$;

-- RLS (enable, policies to be added in supabase SQL editor)
alter table public.profiles enable row level security;
alter table public.verifications enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.booking_policies enable row level security;
alter table public.bookings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.vehicle_rating_summary enable row level security;
alter table public.profile_settings enable row level security;
alter table public.payouts enable row level security;
alter table public.payout_methods enable row level security;
alter table public.analytics_events enable row level security;
alter table public.notification_deliveries enable row level security;
