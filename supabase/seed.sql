-- Seed base booking policies
insert into public.booking_policies (name, tier, description, price_multiplier, non_refundable)
values
  ('Silver Coverage', 'silver', 'Essential protection with standard support.', 1.00, true),
  ('Gold Coverage', 'gold', 'Enhanced protection with priority support.', 1.15, true),
  ('Platinum Coverage', 'platinum', 'Maximum protection with concierge support.', 1.30, true);
