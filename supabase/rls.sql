-- Ridegrid RLS policies (draft)

-- Helper function to avoid RLS recursion when checking admin role
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Profiles: users can read/update their own profile
create policy "profiles_self_select" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id);

-- Public can read basic profiles (for host pages)
create policy "profiles_public_select" on public.profiles
  for select using (true);

-- Admins can manage all profiles
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin());

-- Verifications: user can manage their own
create policy "verifications_self_all" on public.verifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "verifications_admin_all" on public.verifications
  for all using (public.is_admin());

-- Profile settings
create policy "profile_settings_self_all" on public.profile_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "profile_settings_admin_all" on public.profile_settings
  for all using (public.is_admin());

-- Vehicles
create policy "vehicles_public_select" on public.vehicles
  for select using (status = 'active');

create policy "vehicles_host_manage" on public.vehicles
  for all using (auth.uid() = host_id) with check (auth.uid() = host_id);

create policy "vehicles_admin_all" on public.vehicles
  for all using (public.is_admin());

-- Vehicle images
create policy "vehicle_images_public_select" on public.vehicle_images
  for select using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.status = 'active'
    )
  );

create policy "vehicle_images_host_manage" on public.vehicle_images
  for all using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.host_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.host_id = auth.uid()
    )
  );

-- Availability blocks
create policy "availability_host_manage" on public.availability_blocks
  for all using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.host_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.host_id = auth.uid()
    )
  );

-- Booking policies: public read
create policy "booking_policies_public_select" on public.booking_policies
  for select using (true);

-- Bookings
create policy "bookings_renter_select" on public.bookings
  for select using (auth.uid() = renter_id or auth.uid() = host_id);

create policy "bookings_renter_insert" on public.bookings
  for insert with check (auth.uid() = renter_id);

create policy "bookings_participants_update" on public.bookings
  for update using (auth.uid() = renter_id or auth.uid() = host_id);

-- Conversations
create policy "conversations_participants" on public.conversations
  for all using (auth.uid() = renter_id or auth.uid() = host_id)
  with check (auth.uid() = renter_id or auth.uid() = host_id);

-- Messages
create policy "messages_participants" on public.messages
  for all using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.renter_id = auth.uid() or c.host_id = auth.uid())
    )
  ) with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.renter_id = auth.uid() or c.host_id = auth.uid())
    )
  );

-- Reviews: only after booking completed
create policy "reviews_participants_after_completion" on public.reviews
  for insert with check (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.status = 'completed'
        and (b.renter_id = auth.uid() or b.host_id = auth.uid())
    )
  );

create policy "reviews_public_select" on public.reviews
  for select using (true);

-- Rating summary: public read
create policy "vehicle_rating_summary_public_select" on public.vehicle_rating_summary
  for select using (true);

-- Payouts: host + admin
create policy "payouts_host_select" on public.payouts
  for select using (auth.uid() = host_id);

create policy "payouts_admin_all" on public.payouts
  for all using (public.is_admin());

-- Payout methods
create policy "payout_methods_self_all" on public.payout_methods
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "payout_methods_admin_all" on public.payout_methods
  for all using (public.is_admin());

-- Notification deliveries
create policy "notification_deliveries_self_select" on public.notification_deliveries
  for select using (auth.uid() = user_id);

create policy "notification_deliveries_admin_all" on public.notification_deliveries
  for all using (public.is_admin());

-- Analytics events: insert for anyone, read for admin
create policy "analytics_events_insert" on public.analytics_events
  for insert with check (true);

create policy "analytics_events_admin_select" on public.analytics_events
  for select using (public.is_admin());
