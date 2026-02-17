-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (new.id, 'renter', coalesce(new.raw_user_meta_data->>'full_name', null));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Updated at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

create trigger verifications_updated_at
before update on public.verifications
for each row execute procedure public.set_updated_at();

create trigger profile_settings_updated_at
before update on public.profile_settings
for each row execute procedure public.set_updated_at();

create trigger vehicles_updated_at
before update on public.vehicles
for each row execute procedure public.set_updated_at();

create trigger bookings_updated_at
before update on public.bookings
for each row execute procedure public.set_updated_at();

create trigger payout_methods_updated_at
before update on public.payout_methods
for each row execute procedure public.set_updated_at();

-- Refresh vehicle rating summary
create or replace function public.refresh_vehicle_rating_summary()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vehicle_id uuid;
  v_avg numeric(3,2);
  v_count int;
begin
  select vehicle_id into v_vehicle_id from public.bookings where id = coalesce(new.booking_id, old.booking_id);

  if v_vehicle_id is null then
    return null;
  end if;

  select coalesce(avg(r.rating), 0), count(*)
    into v_avg, v_count
  from public.reviews r
  join public.bookings b on b.id = r.booking_id
  where b.vehicle_id = v_vehicle_id;

  insert into public.vehicle_rating_summary (vehicle_id, avg_rating, rating_count, updated_at)
  values (v_vehicle_id, v_avg, v_count, now())
  on conflict (vehicle_id) do update
    set avg_rating = excluded.avg_rating,
        rating_count = excluded.rating_count,
        updated_at = now();

  return null;
end;
$$;

create trigger reviews_refresh_vehicle_rating_summary
after insert or update or delete on public.reviews
for each row execute procedure public.refresh_vehicle_rating_summary();
