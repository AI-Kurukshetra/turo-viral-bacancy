export const filters = [
  "Price",
  "Body type",
  "Seats",
  "Transmission",
  "Fuel",
  "Rating",
  "Instant book",
  "Delivery",
  "Mileage",
  "Host rating"
];

export const vehicleTypes = [
  "Sedan",
  "SUV",
  "Coupe",
  "Truck",
  "Van",
  "Convertible",
  "Luxury",
  "EV"
];

export type PolicyTier = "silver" | "gold" | "platinum";

export const policyCopy: Record<PolicyTier, string> = {
  silver: "Essential protection with standard support.",
  gold: "Enhanced protection with priority support.",
  platinum: "Maximum protection with concierge support."
};
