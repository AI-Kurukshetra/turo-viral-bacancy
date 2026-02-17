import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });
dotenv.config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add them to .env.local.");
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const required = [
  "profiles",
  "vehicles",
  "vehicle_images",
  "bookings",
  "availability_blocks",
  "booking_policies",
  "conversations",
  "messages",
  "reviews",
  "payouts",
  "analytics_events"
];

const { data, error } = await supabase
  .from("information_schema.tables")
  .select("table_name")
  .eq("table_schema", "public");

if (error) {
  console.error(error);
  process.exit(1);
}

const existing = new Set(data.map((row) => row.table_name));
const missing = required.filter((table) => !existing.has(table));

if (missing.length > 0) {
  console.error("Missing tables:", missing.join(", "));
  process.exit(1);
}

console.log("Database schema looks good.");
