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

const hosts = [
  { email: "host1@ridegrid.com", full_name: "Olivia Chen" },
  { email: "host2@ridegrid.com", full_name: "Marcus Hale" },
  { email: "host3@ridegrid.com", full_name: "Priya Singh" },
  { email: "host4@ridegrid.com", full_name: "Lucas Moreno" },
  { email: "host5@ridegrid.com", full_name: "Avery Patel" },
  { email: "host6@ridegrid.com", full_name: "Noah Brooks" }
];

const seedUsers = [
  {
    email: "viral.parekh+user@bacancy.com",
    full_name: "Viral Parekh",
    role: "renter",
    password: "viral.parekh+user@bacancy.com"
  },
  {
    email: "viral.parekh+host@bacancy.com",
    full_name: "Viral Parekh",
    role: "host",
    password: "viral.parekh+host@bacancy.com"
  },
  {
    email: "viral.parekh+admin@bacancy.com",
    full_name: "Viral Parekh",
    role: "admin",
    password: "viral.parekh+admin@bacancy.com"
  }
];

const baseVehicles = [
  {
    title: "Tesla Model S Plaid",
    make: "Tesla",
    model: "Model S",
    year: 2023,
    location_city: "San Francisco",
    location_state: "CA",
    daily_rate_cents: 17500,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "High-performance EV with premium tech.",
    images: [
      "https://images.unsplash.com/photo-1511391032701-9dca0b50c1b0?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Range Rover Sport",
    make: "Land Rover",
    model: "Range Rover Sport",
    year: 2023,
    location_city: "Los Angeles",
    location_state: "CA",
    daily_rate_cents: 21000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Luxury SUV with a commanding ride.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Porsche Taycan",
    make: "Porsche",
    model: "Taycan",
    year: 2022,
    location_city: "Miami",
    location_state: "FL",
    daily_rate_cents: 24000,
    seats: 4,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Electric performance with Porsche DNA.",
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "BMW X7 M60i",
    make: "BMW",
    model: "X7",
    year: 2024,
    location_city: "New York",
    location_state: "NY",
    daily_rate_cents: 19500,
    seats: 7,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Flagship SUV with lounge-level comfort.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Mercedes-Benz G-Wagon",
    make: "Mercedes",
    model: "G-Class",
    year: 2023,
    location_city: "Houston",
    location_state: "TX",
    daily_rate_cents: 26000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Iconic luxury SUV with rugged style.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Lucid Air Grand Touring",
    make: "Lucid",
    model: "Air",
    year: 2023,
    location_city: "Seattle",
    location_state: "WA",
    daily_rate_cents: 22000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Ultra-luxury EV with unmatched range.",
    images: [
      "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Cadillac Escalade",
    make: "Cadillac",
    model: "Escalade",
    year: 2023,
    location_city: "Chicago",
    location_state: "IL",
    daily_rate_cents: 20000,
    seats: 7,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Three-row luxury for executive travel.",
    images: [
      "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Audi RS7",
    make: "Audi",
    model: "RS7",
    year: 2022,
    location_city: "San Diego",
    location_state: "CA",
    daily_rate_cents: 18500,
    seats: 4,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Sportback with exhilarating power.",
    images: [
      "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Jeep Wrangler 4xe",
    make: "Jeep",
    model: "Wrangler",
    year: 2023,
    location_city: "Denver",
    location_state: "CO",
    daily_rate_cents: 14500,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Hybrid",
    description: "Adventure-ready plug-in hybrid.",
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Ford Bronco Wildtrak",
    make: "Ford",
    model: "Bronco",
    year: 2022,
    location_city: "Austin",
    location_state: "TX",
    daily_rate_cents: 15500,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Rugged SUV built for trail days.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Toyota Supra",
    make: "Toyota",
    model: "Supra",
    year: 2021,
    location_city: "Las Vegas",
    location_state: "NV",
    daily_rate_cents: 14000,
    seats: 2,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Two-seat performance coupe.",
    images: [
      "https://images.unsplash.com/photo-1511391032701-9dca0b50c1b0?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Chevrolet Corvette C8",
    make: "Chevrolet",
    model: "Corvette",
    year: 2023,
    location_city: "Phoenix",
    location_state: "AZ",
    daily_rate_cents: 19000,
    seats: 2,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Mid-engine supercar thrills.",
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Mercedes-Benz S-Class",
    make: "Mercedes",
    model: "S-Class",
    year: 2023,
    location_city: "Washington",
    location_state: "DC",
    daily_rate_cents: 23000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Executive sedan with flagship tech.",
    images: [
      "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Genesis GV80",
    make: "Genesis",
    model: "GV80",
    year: 2022,
    location_city: "Atlanta",
    location_state: "GA",
    daily_rate_cents: 16500,
    seats: 7,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Luxury SUV with refined comfort.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Rivian R1S",
    make: "Rivian",
    model: "R1S",
    year: 2024,
    location_city: "Portland",
    location_state: "OR",
    daily_rate_cents: 20500,
    seats: 7,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Electric adventure SUV.",
    images: [
      "https://images.unsplash.com/photo-1511391032701-9dca0b50c1b0?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Polestar 2",
    make: "Polestar",
    model: "2",
    year: 2023,
    location_city: "Boston",
    location_state: "MA",
    daily_rate_cents: 13500,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Minimalist Scandinavian EV.",
    images: [
      "https://images.unsplash.com/photo-1511391032701-9dca0b50c1b0?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Lexus LC 500",
    make: "Lexus",
    model: "LC 500",
    year: 2022,
    location_city: "Nashville",
    location_state: "TN",
    daily_rate_cents: 18000,
    seats: 4,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Grand touring coupe with timeless design.",
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Tesla Model X",
    make: "Tesla",
    model: "Model X",
    year: 2023,
    location_city: "San Jose",
    location_state: "CA",
    daily_rate_cents: 18500,
    seats: 6,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Falcon wing doors and premium comfort.",
    images: [
      "https://images.unsplash.com/photo-1511391032701-9dca0b50c1b0?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Bentley Bentayga",
    make: "Bentley",
    model: "Bentayga",
    year: 2022,
    location_city: "Dallas",
    location_state: "TX",
    daily_rate_cents: 32000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Ultra-luxury SUV with handcrafted interior.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Maserati Levante",
    make: "Maserati",
    model: "Levante",
    year: 2021,
    location_city: "Scottsdale",
    location_state: "AZ",
    daily_rate_cents: 17500,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Italian performance SUV.",
    images: [
      "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Volvo XC90 Recharge",
    make: "Volvo",
    model: "XC90",
    year: 2023,
    location_city: "Minneapolis",
    location_state: "MN",
    daily_rate_cents: 16000,
    seats: 7,
    transmission: "Automatic",
    fuel_type: "Hybrid",
    description: "Luxury hybrid family SUV.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Mini Cooper SE",
    make: "Mini",
    model: "Cooper SE",
    year: 2022,
    location_city: "San Diego",
    location_state: "CA",
    daily_rate_cents: 9500,
    seats: 4,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Compact EV perfect for city trips.",
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Alfa Romeo Giulia Quadrifoglio",
    make: "Alfa Romeo",
    model: "Giulia",
    year: 2021,
    location_city: "Philadelphia",
    location_state: "PA",
    daily_rate_cents: 17000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "Gas",
    description: "Italian sport sedan with race DNA.",
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Kia EV6 GT-Line",
    make: "Kia",
    model: "EV6",
    year: 2023,
    location_city: "Orlando",
    location_state: "FL",
    daily_rate_cents: 12000,
    seats: 5,
    transmission: "Automatic",
    fuel_type: "EV",
    description: "Fast-charging EV with bold styling.",
    images: [
      "https://images.unsplash.com/photo-1511391032701-9dca0b50c1b0?auto=format&fit=crop&w=1200&q=80"
    ]
  }
];

const extraCities = [
  ["San Jose", "CA"],
  ["Irvine", "CA"],
  ["Tampa", "FL"],
  ["Charlotte", "NC"],
  ["Columbus", "OH"],
  ["Kansas City", "MO"],
  ["New Orleans", "LA"],
  ["Salt Lake City", "UT"],
  ["Raleigh", "NC"],
  ["Detroit", "MI"],
  ["Pittsburgh", "PA"],
  ["Cincinnati", "OH"],
  ["St. Louis", "MO"],
  ["San Antonio", "TX"],
  ["Boise", "ID"],
  ["Honolulu", "HI"],
  ["Anchorage", "AK"],
  ["Boulder", "CO"],
  ["Santa Fe", "NM"],
  ["Providence", "RI"],
  ["Madison", "WI"],
  ["Richmond", "VA"],
  ["Spokane", "WA"],
  ["Las Cruces", "NM"],
  ["Sarasota", "FL"],
  ["Savannah", "GA"],
  ["Birmingham", "AL"],
  ["Reno", "NV"],
  ["Tulsa", "OK"],
  ["Fresno", "CA"],
  ["Fort Lauderdale", "FL"],
  ["Omaha", "NE"],
  ["Lexington", "KY"],
  ["Des Moines", "IA"],
  ["Little Rock", "AR"],
  ["Chattanooga", "TN"],
  ["Nashua", "NH"],
  ["Newark", "NJ"],
  ["Jersey City", "NJ"],
  ["Sacramento", "CA"],
  ["Santa Barbara", "CA"],
  ["Syracuse", "NY"],
  ["Buffalo", "NY"],
  ["New Haven", "CT"],
  ["Portsmouth", "NH"],
  ["Palm Springs", "CA"],
  ["Jackson", "MS"],
  ["Greenville", "SC"],
  ["Augusta", "GA"]
];

function expandVehicles(targetCount = 50) {
  const vehicles = [...baseVehicles];
  let index = 0;

  while (vehicles.length < targetCount) {
    const base = baseVehicles[index % baseVehicles.length];
    const [city, state] = extraCities[index % extraCities.length];
    vehicles.push({
      ...base,
      title: `${base.title} · ${city}`,
      location_city: city,
      location_state: state,
      daily_rate_cents: base.daily_rate_cents + (index % 5) * 500
    });
    index += 1;
  }

  return vehicles;
}

const vehicles = expandVehicles(50);

async function ensureHosts() {
  const hostAccounts = [
    ...hosts.map((host) => ({ ...host, role: "host", password: "Ridegrid2024!" })),
    ...seedUsers.filter((user) => user.role === "host")
  ];
  const nonHostAccounts = seedUsers.filter((user) => user.role !== "host");

  const { data: existing } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200
  });

  const existingUsers = existing?.users ?? [];

  const ensureAccount = async (account) => {
    const already = existingUsers.find((user) => user.email === account.email);
    if (already) {
      return already.id;
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: account.email,
      email_confirm: true,
      password: account.password,
      user_metadata: { full_name: account.full_name }
    });

    if (error) {
      throw error;
    }

    return data.user.id;
  };

  const hostIds = [];
  for (const account of hostAccounts) {
    const id = await ensureAccount(account);
    hostIds.push(id);
  }

  const otherIds = [];
  for (const account of nonHostAccounts) {
    const id = await ensureAccount(account);
    otherIds.push({ id, ...account });
  }

  const profileUpdates = [
    ...hostAccounts.map((account, index) => ({
      id: hostIds[index],
      role: "host",
      full_name: account.full_name
    })),
    ...otherIds.map((account) => ({
      id: account.id,
      role: account.role,
      full_name: account.full_name
    }))
  ];

  await supabase.from("profiles").upsert(profileUpdates);

  return hostIds;
}

async function seedVehicles() {
  const hostIds = await ensureHosts();
  const vehicleIds = [];

  let hostIndex = 0;
  for (const vehicle of vehicles) {
    const hostId = hostIds[hostIndex % hostIds.length];
    hostIndex += 1;

    const { data: vehicleRecord, error } = await supabase
      .from("vehicles")
      .insert({
        host_id: hostId,
        title: vehicle.title,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        status: "active",
        location_city: vehicle.location_city,
        location_state: vehicle.location_state,
        daily_rate_cents: vehicle.daily_rate_cents,
        description: vehicle.description,
        seats: vehicle.seats,
        transmission: vehicle.transmission,
        fuel_type: vehicle.fuel_type,
        instant_book: true
      })
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    vehicleIds.push(vehicleRecord.id);

    const imageRows = vehicle.images.map((url, index) => ({
      vehicle_id: vehicleRecord.id,
      url,
      sort_order: index
    }));

    await supabase.from("vehicle_images").insert(imageRows);
  }

  return { hostIds, vehicleIds };
}

async function seedBookings({ hostIds, vehicleIds }) {
  const { data: existing } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200
  });
  const existingUsers = existing?.users ?? [];
  const renter = existingUsers.find((user) => user.email === "viral.parekh+user@bacancy.com");

  if (!renter) {
    console.warn("Seed renter user not found. Skipping bookings seed.");
    return;
  }

  const now = new Date();
  const bookings = [
    {
      vehicle_id: vehicleIds[0],
      host_id: hostIds[0],
      renter_id: renter.id,
      start_at: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      end_at: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      total_cents: 42000,
      status: "confirmed"
    },
    {
      vehicle_id: vehicleIds[1],
      host_id: hostIds[1],
      renter_id: renter.id,
      start_at: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      end_at: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      total_cents: 36000,
      status: "completed"
    },
    {
      vehicle_id: vehicleIds[2],
      host_id: hostIds[2],
      renter_id: renter.id,
      start_at: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      end_at: new Date(now.getTime() + 9 * 24 * 60 * 60 * 1000).toISOString(),
      total_cents: 52000,
      status: "confirmed"
    },
    {
      vehicle_id: vehicleIds[3],
      host_id: hostIds[3],
      renter_id: renter.id,
      start_at: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      end_at: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      total_cents: 61000,
      status: "completed"
    },
    {
      vehicle_id: vehicleIds[4],
      host_id: hostIds[4],
      renter_id: renter.id,
      start_at: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      end_at: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000).toISOString(),
      total_cents: 18000,
      status: "confirmed"
    }
  ].filter((row) => row.vehicle_id && row.host_id);

  await supabase.from("bookings").insert(bookings);
}

seedVehicles()
  .then(async (result) => {
    if (result) {
      await seedBookings(result);
    }
  })
  .then(() => {
    console.log("Seed complete");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
