import type { DestinationSlug } from "./destinations";

export type TourCategory =
  | "cultural"
  | "hill-country"
  | "wildlife"
  | "beach"
  | "honeymoon"
  | "local-weekend";

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface Tour {
  slug: string;
  title: string;
  shortTitle: string;
  category: TourCategory;
  audience: "both" | "foreign" | "local";
  days: number;
  nights: number;
  priceUsd: number;
  priceLkr: number;
  priceUnit: "per person" | "per couple" | "per group (up to 4)";
  image: string;
  imageAlt: string;
  destinations: DestinationSlug[];
  bestSeason: string;
  difficulty: "Easy" | "Moderate" | "Active";
  featured: boolean;
  summary: string;
  highlights: string[];
  includes: string[];
  excludes: string[];
  itinerary: ItineraryDay[];
  seoTitle: string;
  seoDescription: string;
}

export const TOUR_CATEGORY_LABELS: Record<TourCategory, string> = {
  cultural: "Cultural & Heritage",
  "hill-country": "Hill Country & Tea",
  wildlife: "Wildlife Safari",
  beach: "Beach & Coast",
  honeymoon: "Honeymoon",
  "local-weekend": "Local Weekend Escape",
};

export const TOURS: Tour[] = [
  {
    slug: "classic-sri-lanka-10-days",
    title: "Classic Sri Lanka Grand Loop — 10 Days",
    shortTitle: "Classic Grand Loop",
    category: "cultural",
    audience: "both",
    days: 10,
    nights: 9,
    priceUsd: 1180,
    priceLkr: 350000,
    priceUnit: "per person",
    image: "/images/hero-sigiriya.jpg",
    imageAlt: "Sigiriya Lion Rock sunrise view featured on the Classic Sri Lanka 10-day tour",
    destinations: ["sigiriya", "kandy", "nuwara-eliya", "ella", "yala", "mirissa", "galle"],
    bestSeason: "November – April",
    difficulty: "Moderate",
    featured: true,
    summary:
      "Our signature island circuit connecting ancient rock fortresses, misty Ceylon tea plantations, the scenic blue train, a leopard safari in Yala, and golden southern beaches.",
    highlights: [
      "Private A/C vehicle & English-speaking chauffeur-guide throughout",
      "Sigiriya Lion Rock sunrise climb & wild elephant safari",
      "Reserved seats on the famous Kandy-to-Ella hill-country train",
      "Morning 4×4 jeep safari inside Yala National Park",
      "Unwind along Mirissa beaches & sunset walk at Galle Fort",
    ],
    includes: [
      "9 nights hand-picked boutique or 4-star accommodation with breakfast",
      "Private air-conditioned car/van with fuel, tolls & parking",
      "Licensed English-speaking chauffeur-guide (Sinhala/Tamil on request)",
      "BIA airport pickup & drop-off with bottled water daily",
      "Yala 4×4 safari jeep & reserved hill-country train tickets",
    ],
    excludes: [
      "International flights & Sri Lanka ETA visa fee",
      "Lunches, dinners & personal expenses",
      "Monument & national park entrance tickets (optional add-on)",
      "Tips & travel insurance",
    ],
    itinerary: [
      { day: 1, title: "Arrive in Colombo / BIA → Transfer to Sigiriya", description: "Warm welcome at the airport, drive inland to the Cultural Triangle with a stop at Dambulla Cave Temple." },
      { day: 2, title: "Sigiriya Lion Rock & Village Experience", description: "Sunrise climb of Sigiriya, authentic Sri Lankan cooking lunch, and afternoon Minneriya elephant safari." },
      { day: 3, title: "Sigiriya → Spice Garden → Kandy", description: "Journey south to the royal hill capital for the Temple of the Tooth evening ceremony and Kandy Lake walk." },
      { day: 4, title: "Peradeniya Gardens → Nuwara Eliya", description: "Ascend past Ramboda Falls into emerald tea country with a guided Ceylon tea factory tasting." },
      { day: 5, title: "Scenic Blue Train to Ella", description: "Ride one of the world's most scenic rail lines past waterfalls and ridges before arriving in Ella." },
      { day: 6, title: "Ella — Nine Arch Bridge & Little Adam's Peak", description: "Sunrise bridge visit, easy ridge hike, and relaxed café afternoon overlooking Ella Gap." },
      { day: 7, title: "Ella → Yala National Park Safari", description: "Descend to the dry zone for an unforgettable afternoon or dawn 4×4 safari tracking leopards and elephants." },
      { day: 8, title: "Yala → Mirissa South Coast", description: "Check into your coastal sanctuary, swim in warm turquoise waters, and watch sunset at Coconut Tree Hill." },
      { day: 9, title: "Mirissa Beach Leisure & Galle Fort Sunset", description: "Optional morning whale watching, followed by a sunset stroll along the UNESCO Dutch ramparts of Galle." },
      { day: 10, title: "Departure Transfer to Colombo / BIA Airport", description: "Smooth Southern Expressway drive back to the airport or your Colombo hotel." },
    ],
    seoTitle: "Classic Sri Lanka 10-Day Private Tour | Sigiriya, Ella, Yala & Mirissa",
    seoDescription:
      "Our bestselling 10-day Sri Lanka private itinerary covering Sigiriya, Kandy, Nuwara Eliya, Ella train, Yala safari, Mirissa & Galle. Request a custom USD or LKR quote.",
  },
  {
    slug: "cultural-triangle-7-days",
    title: "Cultural Triangle & Hill Country — 7 Days",
    shortTitle: "Cultural & Hills",
    category: "cultural",
    audience: "both",
    days: 7,
    nights: 6,
    priceUsd: 790,
    priceLkr: 235000,
    priceUnit: "per person",
    image: "/images/dest-kandy.jpg",
    imageAlt: "Sacred Temple of the Tooth and Kandy Lake on the 7-day cultural tour",
    destinations: ["sigiriya", "kandy", "nuwara-eliya", "ella"],
    bestSeason: "Year-round",
    difficulty: "Moderate",
    featured: true,
    summary:
      "Ideal for travelers with one unforgettable week: explore UNESCO temples, climb Sigiriya Rock, taste fresh highland tea, and cross the Nine Arch Bridge in Ella.",
    highlights: [
      "Sigiriya Lion Rock & Dambulla Cave Temple",
      "Sacred Temple of the Tooth evening puja in Kandy",
      "Tea estate walk & tasting in Nuwara Eliya",
      "Iconic highland train ride into Ella",
    ],
    includes: [
      "6 nights accommodation with daily breakfast",
      "Private A/C vehicle & experienced chauffeur-guide",
      "Airport or Colombo pickup & drop-off",
      "Highland train ticket booking assistance",
    ],
    excludes: [
      "Entrance tickets & meals not listed",
      "Travel insurance & gratuities",
    ],
    itinerary: [
      { day: 1, title: "Colombo / BIA → Dambulla → Sigiriya", description: "Settle into the lush Cultural Triangle." },
      { day: 2, title: "Sigiriya Sunrise & Elephant Safari", description: "Climb the ancient fortress and spot wild elephants in the afternoon." },
      { day: 3, title: "Sigiriya → Kandy", description: "Drive to Kandy via Matale spice garden; evening temple visit." },
      { day: 4, title: "Kandy → Nuwara Eliya", description: "Botanical gardens, Ramboda Falls, and tea tasting." },
      { day: 5, title: "Train Journey to Ella", description: "Iconic mountain rail route through misty tea hills." },
      { day: 6, title: "Ella Highlights", description: "Nine Arch Bridge and Little Adam's Peak hike." },
      { day: 7, title: "Return to Colombo / Airport", description: "Scenic highland descent and departure transfer." },
    ],
    seoTitle: "7-Day Sri Lanka Cultural Triangle & Hill Country Tour | Serendib Trails",
    seoDescription:
      "Discover Sigiriya, Kandy, Nuwara Eliya & Ella in 7 seamless days with a private Sri Lankan driver-guide. Customize hotels, dates, and budget online.",
  },
  {
    slug: "misty-highlands-ella-escape-4-days",
    title: "Misty Highlands & Scenic Train Escape — 4 Days",
    shortTitle: "Highlands & Train",
    category: "hill-country",
    audience: "both",
    days: 4,
    nights: 3,
    priceUsd: 420,
    priceLkr: 95000,
    priceUnit: "per person",
    image: "/images/dest-ella.jpg",
    imageAlt: "Nine Arch Bridge and blue train crossing misty hills of Ella",
    destinations: ["kandy", "nuwara-eliya", "ella"],
    bestSeason: "December – May",
    difficulty: "Easy",
    featured: true,
    summary:
      "Breathe cool mountain air across Kandy, Nuwara Eliya, and Ella. Designed for both overseas short-break travelers and Sri Lankan families escaping the city.",
    highlights: [
      "Scenic hill-country train from Nanu Oya to Ella",
      "Guided Ceylon tea factory experience",
      "Nine Arch Bridge & Little Adam's Peak views",
      "Flexible Colombo or Kandy pickup",
    ],
    includes: [
      "3 nights boutique hill-country stays with breakfast",
      "Private A/C car/van with chauffeur",
      "Train ticket reservation support",
    ],
    excludes: [
      "Lunches, dinners & optional hikes",
      "Personal expenses",
    ],
    itinerary: [
      { day: 1, title: "Colombo → Kandy", description: "Scenic inland drive, Kandy Lake stroll, and evening Temple of the Tooth visit." },
      { day: 2, title: "Kandy → Nuwara Eliya", description: "Waterfalls, lush tea estates, and Gregory Lake evening." },
      { day: 3, title: "Scenic Train → Ella", description: "Board the iconic blue train to Ella, sunset walk to Little Adam's Peak." },
      { day: 4, title: "Nine Arch Bridge → Return", description: "Morning photo walk at the bridge and comfortable drive back." },
    ],
    seoTitle: "4-Day Ella & Nuwara Eliya Train Tour Package | Serendib Trails",
    seoDescription:
      "Short on time? Experience Kandy, Nuwara Eliya tea estates, and the Ella blue train in 4 days. Affordable USD & LKR rates for local and foreign travelers.",
  },
  {
    slug: "yala-wildlife-south-coast-5-days",
    title: "Yala Wildlife & Southern Coast Safari — 5 Days",
    shortTitle: "Wildlife & Coast",
    category: "wildlife",
    audience: "both",
    days: 5,
    nights: 4,
    priceUsd: 640,
    priceLkr: 165000,
    priceUnit: "per person",
    image: "/images/dest-yala.jpg",
    imageAlt: "Leopard sighting on a golden morning jeep safari in Yala National Park",
    destinations: ["yala", "mirissa", "galle"],
    bestSeason: "February – July",
    difficulty: "Easy",
    featured: true,
    summary:
      "Track Sri Lankan leopards and wild elephants at dawn in Yala before unwinding along the golden surf bays of Mirissa and the historic walls of Galle Fort.",
    highlights: [
      "Private dawn 4×4 jeep safari in Yala National Park",
      "Evening oceanfront stay near Mirissa Beach",
      "UNESCO Galle Fort ramparts & lighthouse walk",
      "Smooth Southern Expressway transfers",
    ],
    includes: [
      "4 nights safari lodge & beach hotel stays with breakfast",
      "Private A/C vehicle & driver",
      "1 private 4×4 Yala safari jeep with tracker",
    ],
    excludes: [
      "National park entrance tickets",
      "Meals not listed & tips",
    ],
    itinerary: [
      { day: 1, title: "Colombo → Galle Fort", description: "Coastal drive along the Southern Expressway; sunset rampart walk." },
      { day: 2, title: "Galle → Mirissa Beach", description: "Morning beach time, surfing or snorkeling, sunset at Coconut Tree Hill." },
      { day: 3, title: "Mirissa → Yala Safari Camp", description: "Scenic drive east to your safari lodge bordering Yala." },
      { day: 4, title: "Dawn Yala Leopard Safari", description: "Early-morning 4×4 safari with packed breakfast, relaxed afternoon by the pool." },
      { day: 5, title: "Return to Colombo / BIA", description: "Comfortable transfer back with optional coastal stop." },
    ],
    seoTitle: "5-Day Yala Safari & Mirissa Beach Tour | Serendib Trails",
    seoDescription:
      "Combine thrilling leopard spotting in Yala National Park with sunny Mirissa beaches and Galle Fort in 5 tailored days. Request a quote in USD or LKR.",
  },
  {
    slug: "tropical-south-coast-honeymoon-8-days",
    title: "Romantic Sri Lanka Honeymoon — 8 Days",
    shortTitle: "Island Honeymoon",
    category: "honeymoon",
    audience: "both",
    days: 8,
    nights: 7,
    priceUsd: 2150,
    priceLkr: 590000,
    priceUnit: "per couple",
    image: "/images/dest-mirissa.jpg",
    imageAlt: "Golden sunset palm headland overlooking the ocean in Mirissa for honeymoon couples",
    destinations: ["kandy", "nuwara-eliya", "ella", "galle", "mirissa"],
    bestSeason: "November – April",
    difficulty: "Easy",
    featured: true,
    summary:
      "Hand-picked boutique villas, misty mountain breakfasts, a scenic train journey, candlelight beach dining, and private chauffeur service tailored just for two.",
    highlights: [
      "Boutique pool villas & romantic room setup",
      "Private candlelight dinner by the Indian Ocean",
      "Scenic highland train ride & tea estate stay",
      "Flexible relaxed pace — zero rushed schedules",
    ],
    includes: [
      "7 nights boutique/luxury stays (per couple) with breakfast",
      "1 complimentary romantic beachfront dinner",
      "Private chauffeur-driven sedan throughout",
      "Airport welcome with flower garlands",
    ],
    excludes: [
      "Flights, visa & spa extras",
      "Optional whale-watching excursion",
    ],
    itinerary: [
      { day: 1, title: "Arrival → Kandy Hills Retreat", description: "Private pickup to a tranquil hillside boutique hotel." },
      { day: 2, title: "Kandy → Tea Country Bungalow", description: "Scenic drive to Nuwara Eliya with private tea tasting." },
      { day: 3, title: "First-Class Train to Ella", description: "Sit side-by-side along the island's loveliest rail journey." },
      { day: 4, title: "Ella Mountain Serenity", description: "Nine Arch Bridge stroll and private veranda views." },
      { day: 5, title: "Ella → Galle Heritage Villa", description: "Check into a restored colonial sanctuary inside Galle Fort." },
      { day: 6, title: "Galle → Mirissa Beach Villa", description: "Relax by the shore with a sunset candlelight dinner." },
      { day: 7, title: "Mirissa Leisure Day", description: "Optional spa massage, beach walk, or yacht sunset cruise." },
      { day: 8, title: "Departure Transfer", description: "Private transfer back to Colombo or BIA airport." },
    ],
    seoTitle: "Sri Lanka Honeymoon Package — 8 Days Boutique Villas | Serendib Trails",
    seoDescription:
      "Plan a dream Sri Lanka honeymoon with boutique tea bungalows, scenic train rides, Galle Fort, and private Mirissa beach villas. Custom quotes for couples.",
  },
  {
    slug: "east-coast-trinco-cultural-7-days",
    title: "East Coast Sun & Ancient Wonders — 7 Days",
    shortTitle: "East Coast & Culture",
    category: "beach",
    audience: "both",
    days: 7,
    nights: 6,
    priceUsd: 860,
    priceLkr: 245000,
    priceUnit: "per person",
    image: "/images/dest-trincomalee.jpg",
    imageAlt: "Turquoise lagoon waters and palm shoreline in Trincomalee on Sri Lanka's east coast",
    destinations: ["sigiriya", "trincomalee"],
    bestSeason: "May – September",
    difficulty: "Easy",
    featured: false,
    summary:
      "Our top summer itinerary when the east coast gleams: climb Sigiriya Rock, go on a Minneriya elephant safari, then snorkel coral reefs at Pigeon Island in Trincomalee.",
    highlights: [
      "Calm crystal-clear summer beaches at Nilaveli",
      "Pigeon Island coral reef snorkeling excursion",
      "Sigiriya Lion Rock & Koneswaram cliff temple",
      "Ideal May–September family & couple escape",
    ],
    includes: [
      "6 nights hotel stays with daily breakfast",
      "Private A/C vehicle & driver throughout",
      "Airport or Colombo pickup & drop-off",
    ],
    excludes: [
      "Boat transfer & Pigeon Island tickets",
      "Lunches, dinners & tips",
    ],
    itinerary: [
      { day: 1, title: "Colombo → Sigiriya", description: "Travel to the Cultural Triangle." },
      { day: 2, title: "Sigiriya Rock & Safari", description: "Morning climb and afternoon Minneriya safari." },
      { day: 3, title: "Sigiriya → Trincomalee", description: "Scenic drive to the turquoise east coast." },
      { day: 4, title: "Pigeon Island Snorkeling", description: "Swim among coral reefs and reef sharks in calm blue waters." },
      { day: 5, title: "Nilaveli Beach Day & Koneswaram Temple", description: "Beach leisure and sunset cliff temple views." },
      { day: 6, title: "Optional Whale Watching & Relaxation", description: "Morning whale cruise or quiet spa afternoon." },
      { day: 7, title: "Return to Colombo / Airport", description: "Direct transfer back to your departure point." },
    ],
    seoTitle: "Trincomalee & Sigiriya 7-Day Summer Tour | Serendib Trails",
    seoDescription:
      "The best May to September Sri Lanka holiday: combine Sigiriya, elephant safaris, and Trincomalee's turquoise Nilaveli beach with Pigeon Island snorkeling.",
  },
  {
    slug: "local-weekend-nuwara-eliya-3-days",
    title: "Local Weekend Getaway: Nuwara Eliya — 3 Days",
    shortTitle: "Nuwara Eliya Weekend",
    category: "local-weekend",
    audience: "local",
    days: 3,
    nights: 2,
    priceUsd: 245,
    priceLkr: 69000,
    priceUnit: "per group (up to 4)",
    image: "/images/dest-nuwara-eliya.jpg",
    imageAlt: "Rolling green tea estates in Nuwara Eliya ideal for a Sri Lankan family weekend getaway",
    destinations: ["nuwara-eliya"],
    bestSeason: "Year-round",
    difficulty: "Easy",
    featured: true,
    summary:
      "Specially priced in LKR for Sri Lankan families and groups of friends — private van/car transport from Colombo, cozy highland hotel stay, Gregory Lake, and tea estate visits.",
    highlights: [
      "Transparent LKR family/group package pricing",
      "Private A/C car/van pickup right from your doorstep",
      "Horton Plains or Hakgala Gardens flexible stop",
      "Zero hidden charges — fuel & driver meals included",
    ],
    includes: [
      "Private A/C vehicle from Colombo/Gampaha/Kandy for 3 days",
      "Fuel, highway tolls, parking & driver accommodation",
      "2 nights family room booking assistance at partner bungalows",
    ],
    excludes: [
      "Meals & attraction entry tickets",
      "Optional boat rides or pony rides",
    ],
    itinerary: [
      { day: 1, title: "Morning Pickup → Nuwara Eliya", description: "Stop at Devon & St. Clair's Falls, check in, evening stroll around Gregory Lake." },
      { day: 2, title: "Tea Estate, Victoria Park & Hakgala", description: "Full relaxed day enjoying cool weather, strawberry farms, and mountain viewpoints." },
      { day: 3, title: "Ambewela Farm → Return Home", description: "Morning visit to Ambewela before a relaxed drive back to Colombo." },
    ],
    seoTitle: "Nuwara Eliya 3-Day Weekend Family Package (LKR) | Serendib Trails",
    seoDescription:
      "Affordable Nuwara Eliya family weekend package in LKR with private car/van, driver, fuel, and bungalow booking help. Book via WhatsApp or quick inquiry.",
  },
  {
    slug: "local-weekend-galle-down-south-2-days",
    title: "Local Down South Escape: Galle & Mirissa — 2 Days",
    shortTitle: "Down South Weekend",
    category: "local-weekend",
    audience: "local",
    days: 2,
    nights: 1,
    priceUsd: 165,
    priceLkr: 46000,
    priceUnit: "per group (up to 4)",
    image: "/images/dest-galle.jpg",
    imageAlt: "Sunset coastal view of Galle Fort lighthouse for a quick Down South weekend trip",
    destinations: ["galle", "mirissa"],
    bestSeason: "Year-round",
    difficulty: "Easy",
    featured: false,
    summary:
      "Quick Friday–Sunday coastal refresh from Colombo via the Southern Expressway. Enjoy Galle Fort cafés, Unawatuna swims, and Mirissa sunsets with zero driving stress.",
    highlights: [
      "Expressway door-to-door private transport",
      "Galle Fort, Unawatuna & Coconut Tree Hill",
      "Great for couples, friends & small families",
      "Instant WhatsApp confirmation for weekend slots",
    ],
    includes: [
      "Private A/C car with experienced driver (2 days)",
      "Expressway tolls, fuel & parking included",
      "Recommended boutique villa & seafood dining spots",
    ],
    excludes: [
      "Hotel room (optional add-on rate available)",
      "Food & personal activities",
    ],
    itinerary: [
      { day: 1, title: "Colombo → Galle Fort → Unawatuna", description: "Morning expressway drive, fort cafés, beach swim, and sunset rampart walk." },
      { day: 2, title: "Mirissa → Coconut Tree Hill → Return", description: "Relaxed coastal morning, lunch by the bay, and smooth return to Colombo." },
    ],
    seoTitle: "Galle & Mirissa 2-Day Down South Weekend Trip (LKR) | Serendib Trails",
    seoDescription:
      "Book a stress-free Down South Sri Lanka weekend getaway with private car, driver, tolls, and curated Galle & Mirissa stops at affordable LKR rates.",
  },
];

export function getTourBySlug(slug: string): Tour | undefined {
  return TOURS.find((t) => t.slug === slug);
}

export function getFeaturedTours(): Tour[] {
  return TOURS.filter((t) => t.featured);
}
