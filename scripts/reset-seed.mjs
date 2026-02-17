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

async function wipeTable(table) {
  const { error } = await supabase
    .from(table)
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");

  if (error) {
    throw error;
  }
}

async function reset() {
  const tables = [
    "messages",
    "conversations",
    "reviews",
    "payouts",
    "bookings",
    "availability_blocks",
    "vehicle_images",
    "vehicles",
    "analytics_events"
  ];

  for (const table of tables) {
    await wipeTable(table);
    console.log(`Cleared ${table}`);
  }

  const seedHostEmails = [
    "host1@ridegrid.com",
    "host2@ridegrid.com",
    "host3@ridegrid.com",
    "host4@ridegrid.com",
    "host5@ridegrid.com",
    "host6@ridegrid.com"
  ];

  const { data: usersData } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200
  });

  const users = usersData?.users ?? [];
  for (const email of seedHostEmails) {
    const user = users.find((u) => u.email === email);
    if (user) {
      await supabase.auth.admin.deleteUser(user.id);
      console.log(`Deleted user ${email}`);
    }
  }
}

reset()
  .then(() => {
    console.log("Reset complete");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
