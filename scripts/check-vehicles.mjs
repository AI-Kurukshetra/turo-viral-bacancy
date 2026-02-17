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

const { count: totalCount, error: totalError } = await supabase
  .from("vehicles")
  .select("id", { count: "exact", head: true });

if (totalError) {
  console.error(totalError);
  process.exit(1);
}

const { count: activeCount, error: activeError } = await supabase
  .from("vehicles")
  .select("id", { count: "exact", head: true })
  .eq("status", "active");

if (activeError) {
  console.error(activeError);
  process.exit(1);
}

console.log(`Vehicles total: ${totalCount ?? 0}`);
console.log(`Vehicles active: ${activeCount ?? 0}`);
