export const siteConfig = {
  brandName: "Serendib Trails",
  tagline: "Private Sri Lanka Tours & Tailor-Made Island Journeys",
  shortDescription:
    "Discover Sri Lanka with trusted local experts. Custom tours, chauffeur-guided trips, wildlife safaris, beach escapes, and weekend getaways for foreign & local travelers.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://serendibtrails.lk",
  contact: {
    phoneDisplay: "+94 77 123 4567",
    phoneHref: "+94771234567",
    whatsappNumber: "94771234567",
    email: "hello@serendibtrails.lk",
    address: "No. 42 Galle Road, Colombo 03, Sri Lanka",
    hours: "Daily 8:00 AM – 9:00 PM (IST / UTC+5:30)",
  },
  social: {
    instagram: "https://instagram.com/serendibtrails",
    facebook: "https://facebook.com/serendibtrails",
    tripadvisor: "https://tripadvisor.com",
  },
  currency: {
    defaultUsdToLkrRate: 300,
  },
  seoKeywords: [
    "Sri Lanka tours",
    "Sri Lanka travel packages",
    "private driver Sri Lanka",
    "Sri Lanka itinerary",
    "Sigiriya Kandy Ella tour",
    "Yala safari booking",
    "Mirissa beach holiday",
    "Sri Lanka honeymoon package",
    "local weekend trips Sri Lanka",
    "custom Sri Lanka trip inquiry",
  ],
  stats: {
    travelersHosted: "4,800+",
    avgResponseTime: "Under 2 hrs",
    rating: "4.9 / 5",
    localExperts: "35+ Guides",
  },
} as const;
