export type DestinationSlug =
  | "sigiriya"
  | "ella"
  | "kandy"
  | "mirissa"
  | "yala"
  | "galle"
  | "nuwara-eliya"
  | "trincomalee";

export interface Destination {
  slug: DestinationSlug;
  name: string;
  region: string;
  tagline: string;
  image: string;
  imageAlt: string;
  bestSeason: string;
  idealStay: string;
  highlights: string[];
  description: string;
  gettingThere: string;
  localTips: string;
  seoTitle: string;
  seoDescription: string;
}

export const DESTINATIONS: Destination[] = [
  {
    slug: "sigiriya",
    name: "Sigiriya",
    region: "Cultural Triangle",
    tagline: "Ancient rock fortress rising above mist-draped jungle",
    image: "/images/hero-sigiriya.jpg",
    imageAlt: "Sigiriya Lion Rock fortress rising above lush green jungle at golden sunrise in Sri Lanka",
    bestSeason: "January – April & July – September",
    idealStay: "1 – 2 Nights",
    highlights: [
      "Sunrise climb up UNESCO-listed Sigiriya Lion Rock",
      "Panoramic views from Pidurangala Rock at dusk",
      "Minneriya or Kaudulla wild elephant gathering safari",
      "Traditional village catamaran ride & rice-and-curry lunch",
    ],
    description:
      "Home to the iconic 5th-century sky palace built by King Kashyapa, Sigiriya sits at the heart of Sri Lanka's Cultural Triangle. Surrounded by royal water gardens, ancient frescoes, and wild elephant corridors, it is the island's most unforgettable opening stop.",
    gettingThere:
      "Approx. 4 hours by private vehicle from Bandaranaike International Airport (CMB) or Colombo.",
    localTips:
      "Start the climb before 7:00 AM to beat the midday sun and enjoy clear views across the canopy.",
    seoTitle: "Sigiriya Travel Guide & Private Tours | Serendib Trails",
    seoDescription:
      "Plan your Sigiriya Lion Rock visit with local Sri Lanka experts. Best sunrise timing, Pidurangala hike, elephant safaris, and tailor-made Cultural Triangle packages.",
  },
  {
    slug: "ella",
    name: "Ella",
    region: "Hill Country",
    tagline: "Emerald tea ridges, Nine Arch Bridge & scenic blue trains",
    image: "/images/dest-ella.jpg",
    imageAlt: "Blue hill-country train crossing the stone Nine Arch Bridge surrounded by tea gardens in Ella, Sri Lanka",
    bestSeason: "December – May",
    idealStay: "2 – 3 Nights",
    highlights: [
      "Iconic Kandy-to-Ella scenic hill-country train ride",
      "Nine Arch Bridge sunrise photo walk",
      "Little Adam's Peak gentle ridge hike",
      "Ella Rock trek & Ravana Falls visit",
    ],
    description:
      "Tucked into Sri Lanka's cool central highlands, Ella blends misty mountain trails, sweeping tea estates, and lively café culture. It is a favorite stop for couples, families, and local weekend travelers escaping the coastal heat.",
    gettingThere:
      "Scenic 3-hour train from Nanu Oya (Nuwara Eliya) or 5.5 hours by private car from Colombo via Hatton or Wellawaya.",
    localTips:
      "Book reserved train seats early during peak season — we can arrange tickets and have your driver meet you right at Ella station.",
    seoTitle: "Ella Travel Guide, Nine Arch Bridge & Train Tours | Serendib Trails",
    seoDescription:
      "Explore Ella's Nine Arch Bridge, Little Adam's Peak, and the famous blue train ride. Custom itineraries for foreign visitors and local Sri Lankan weekend trips.",
  },
  {
    slug: "kandy",
    name: "Kandy",
    region: "Central Highlands",
    tagline: "Sacred royal capital ringed by misty forest hills",
    image: "/images/dest-kandy.jpg",
    imageAlt: "Kandy Lake and golden-roofed Temple of the Tooth illuminated peacefully at twilight dusk",
    bestSeason: "December – April",
    idealStay: "1 – 2 Nights",
    highlights: [
      "Temple of the Sacred Tooth Relic evening ceremony",
      "Sunset stroll around tranquil Kandy Lake",
      "Royal Botanical Gardens of Peradeniya",
      "Kandyan cultural dance performance & spice garden",
    ],
    description:
      "Once the last independent kingdom of Sri Lanka, Kandy preserves centuries of living heritage, classical drumming, and sacred architecture nestled around a serene hillside lake.",
    gettingThere:
      "Approx. 3 hours from Colombo or BIA Airport by private vehicle or intercity train.",
    localTips:
      "Dress modestly (shoulders and knees covered) when visiting the Temple of the Tooth and remove shoes at the entrance.",
    seoTitle: "Kandy Tours & Temple of the Tooth Travel Guide | Serendib Trails",
    seoDescription:
      "Visit Kandy Lake, the Temple of the Sacred Tooth Relic, and Peradeniya Gardens with a private chauffeur-guide. Book custom Kandy day tours or multi-day packages.",
  },
  {
    slug: "mirissa",
    name: "Mirissa",
    region: "South Coast",
    tagline: "Golden crescent bays, surf breaks & blue whale watching",
    image: "/images/dest-mirissa.jpg",
    imageAlt: "Coconut Tree Hill headland and golden sunset beach overlooking the Indian Ocean in Mirissa",
    bestSeason: "November – April",
    idealStay: "2 – 4 Nights",
    highlights: [
      "Seasonal blue whale & spinner dolphin boat excursions",
      "Sunset views from Coconut Tree Hill",
      "Gentle surf lessons in nearby Weligama Bay",
      "Fresh grilled seafood dining right on the sand",
    ],
    description:
      "Mirissa captures everything travelers dream about on Sri Lanka's south coast — palm-fringed coves, warm turquoise swells, boutique beachfront villas, and glowing sunsets over the Indian Ocean.",
    gettingThere:
      "Approx. 2.5 hours from Colombo along the Southern Expressway.",
    localTips:
      "Choose ethical whale-watching operators that keep respectful viewing distances; mornings have the calmest seas.",
    seoTitle: "Mirissa Beach Holidays & Whale Watching Tours | Serendib Trails",
    seoDescription:
      "Plan a sun-drenched Mirissa getaway with Coconut Tree Hill sunsets, surfing in Weligama, and ethical whale watching. USD & LKR packages available.",
  },
  {
    slug: "yala",
    name: "Yala National Park",
    region: "Southeast Wildlife",
    tagline: "Wild Sri Lankan leopards, elephants & coastal lagoons",
    image: "/images/dest-yala.jpg",
    imageAlt: "Sri Lankan leopard resting on a sun-dappled rocky outcrop in Yala National Park at sunrise",
    bestSeason: "February – July",
    idealStay: "1 – 2 Nights",
    highlights: [
      "Early-morning 4×4 jeep safari in Block 1 or quieter Block 5",
      "One of the world's highest leopard densities",
      "Asian elephants, sloth bears, crocodiles & peacocks",
      "Luxury glamping tents bordering the national park",
    ],
    description:
      "Bordering the Indian Ocean in Sri Lanka's dry zone, Yala is the island's premier wildlife sanctuary. Dawn jeep safaris wind through scrub jungle, granite outcrops, and shimmering lagoons teeming with birdlife.",
    gettingThere:
      "Approx. 2.5 hours from Ella or 3 hours from Mirissa by private vehicle.",
    localTips:
      "Block 1 closes annually in September for wildlife rest — during that window we guide guests into nearby Lunugamvehera or Udawalawe.",
    seoTitle: "Yala Safari Tours & Leopard Watching Packages | Serendib Trails",
    seoDescription:
      "Book ethical Yala National Park 4×4 jeep safaris with experienced tracker-guides. Combine with Ella, Mirissa, or stay in boutique safari camps.",
  },
  {
    slug: "galle",
    name: "Galle Fort",
    region: "Southwest Coast",
    tagline: "UNESCO Dutch-era ramparts, boutique cafés & coastal light",
    image: "/images/dest-galle.jpg",
    imageAlt: "Galle Dutch Fort white lighthouse framed by coconut palms overlooking the Indian Ocean at sunset",
    bestSeason: "November – April",
    idealStay: "1 – 2 Nights",
    highlights: [
      "Golden-hour walk along the 17th-century sea ramparts",
      "Galle Lighthouse & cobbled Pedlar Street boutiques",
      "Artisan gelato, independent galleries & heritage hotels",
      "Day trip to Unawatuna Beach or Koggala turtle hatchery",
    ],
    description:
      "Built by the Portuguese and fortified by the Dutch, Galle Fort is a living UNESCO heritage town where sea breezes sweep through sunlit courtyards, cinnamon spice shops, and oceanfront ramparts.",
    gettingThere:
      "Only 2 hours from Colombo via the Southern Expressway.",
    localTips:
      "Stay inside the fort walls for quiet early mornings before day-tripper buses arrive, then watch sunset from Flag Rock Bastion.",
    seoTitle: "Galle Fort Tours & Southern Coast Trips | Serendib Trails",
    seoDescription:
      "Discover UNESCO Galle Fort, boutique stays, coastal drives, and nearby Unawatuna beaches. Ideal for day trips from Colombo or southern coastal itineraries.",
  },
  {
    slug: "nuwara-eliya",
    name: "Nuwara Eliya",
    region: "Highland Tea Country",
    tagline: "Cool mountain air, manicured tea estates & misty waterfalls",
    image: "/images/dest-nuwara-eliya.jpg",
    imageAlt: "Rolling emerald Ceylon tea plantations and misty peaks in Nuwara Eliya, Sri Lanka",
    bestSeason: "January – April & August – September",
    idealStay: "1 – 2 Nights",
    highlights: [
      "Guided Ceylon tea factory tasting & plucking walk",
      "Horton Plains & World's End sunrise trek",
      "Gregory Lake boating & colonial-era bungalows",
      "St. Clair's & Devon Falls scenic viewpoints",
    ],
    description:
      "Perched nearly 1,900 meters above sea level, Nuwara Eliya feels worlds apart from the tropical coast. Crisp alpine mornings, historic planter bungalows, and endless carpets of Ceylon tea define the experience.",
    gettingThere:
      "Approx. 2.5 hours uphill from Kandy or 4.5 hours from Colombo.",
    localTips:
      "Pack a light jacket or sweater — evening temperatures often dip to 10–14°C, especially between December and February.",
    seoTitle: "Nuwara Eliya Tea Country Tours & Weekend Trips | Serendib Trails",
    seoDescription:
      "Tour Nuwara Eliya's emerald tea estates, Horton Plains, and Gregory Lake. Popular hill-country escape for both international travelers and local families.",
  },
  {
    slug: "trincomalee",
    name: "Trincomalee",
    region: "East Coast",
    tagline: "Calm turquoise bays, snorkeling & sunlit east-coast beaches",
    image: "/images/dest-trincomalee.jpg",
    imageAlt: "Crystal-clear turquoise bay waters and palm-lined sandy beach in Trincomalee, Sri Lanka",
    bestSeason: "May – September",
    idealStay: "2 – 4 Nights",
    highlights: [
      "Pigeon Island National Park coral reef snorkeling",
      "Shallow glass-clear waters at Nilaveli & Uppuveli beaches",
      "Koneswaram Cliff Temple overlooking the Indian Ocean",
      "East-coast whale watching (peak season May – August)",
    ],
    description:
      "When monsoon winds sweep the south coast, Sri Lanka's east coast shines brightest. Trincomalee offers calm turquoise lagoons, vibrant coral reefs, and laid-back beach mornings from May through September.",
    gettingThere:
      "Approx. 5.5 hours by private vehicle from Colombo, or 2.5 hours from Sigiriya.",
    localTips:
      "Pair Trincomalee with Sigiriya and Polonnaruwa for the ultimate summer dry-zone Sri Lanka itinerary.",
    seoTitle: "Trincomalee & Nilaveli Beach Packages | Serendib Trails",
    seoDescription:
      "Enjoy calm summer beaches, Pigeon Island snorkeling, and Koneswaram Temple in Trincomalee. Custom east-coast packages with USD & LKR rates.",
  },
];

export function getDestinationBySlug(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}
