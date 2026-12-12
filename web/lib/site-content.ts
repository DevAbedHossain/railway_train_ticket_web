/**
 * Shared marketing content for the public pages (home, about, FAQ, contact,
 * footer). One source so the same facts never drift between pages.
 *
 * DUMMY CONTENT: contact details and testimonials below are placeholders for
 * demonstration. Replace them with real details before going live.
 */

/** Public navigation (navbar + footer). */
export const publicNavLinks = [
  { href: "/", label: "Home" },
  { href: "/find-trains", label: "Find Trains" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const

/** DUMMY contact details — replace before launch. */
export const contactDetails = {
  email: "support@railway-demo.com",
  phone: "+880 1700-000000",
  phoneHref: "tel:+8801700000000",
  hotline: "16xxx (demo)",
  address: "House 12, Road 7, Motijheel C/A, Dhaka 1000, Bangladesh",
  hours: "Every day, 8:00 AM – 10:00 PM (Bangladesh time)",
} as const

export type FaqItem = { question: string; answer: string }
export type FaqGroup = { title: string; items: FaqItem[] }

/**
 * Answers follow the approved business rules (docs/domain/BUSINESS_RULES.md).
 * The refund notice is quoted exactly as BINV-010 requires.
 */
export const faqGroups: FaqGroup[] = [
  {
    title: "Booking",
    items: [
      {
        question: "Do I need an account to search for trains?",
        answer:
          "No. Anyone can search routes, compare departure and arrival times, fares and remaining seats. You only sign in when you are ready to book.",
      },
      {
        question: "Can I book tickets for other people?",
        answer:
          "Yes. One booking can hold several tickets, and you enter one passenger name per ticket — so you can book for family, friends or colleagues in a single checkout.",
      },
      {
        question: "Where can I see my bookings?",
        answer:
          "Sign in and open Dashboard → My Bookings. Every booking shows its train, passengers, status and amount.",
      },
    ],
  },
  {
    title: "Payment",
    items: [
      {
        question: "How do I pay?",
        answer:
          "Payments are made in Bangladeshi Taka through SSLCommerz, which supports cards, mobile banking and internet banking. RAILWAY never sees your card details.",
      },
      {
        question: "When is my booking confirmed?",
        answer:
          "Right after your payment succeeds. Seats are checked at that moment, and the booking becomes Confirmed in My Bookings.",
      },
      {
        question: "What if seats sell out while I am paying?",
        answer:
          "Seats are not held before payment. If the train fills up before your payment completes, you will see this message: “Ticket is not available anymore. Your money will be refunded in 48 hours.”",
      },
    ],
  },
  {
    title: "Changes & seats",
    items: [
      {
        question: "Can I cancel or change a confirmed booking?",
        answer:
          "Not at the moment. Confirmed bookings cannot be edited, cancelled or refunded online yet. Contact support if something went wrong.",
      },
      {
        question: "Are the seat counts live?",
        answer:
          "Remaining seats are shown for guidance and can change quickly on busy routes. The final check happens when your payment succeeds.",
      },
    ],
  },
]

/** DUMMY testimonials — sample reviews for demonstration only. */
export const testimonials = [
  {
    quote:
      "I booked Dhaka to Chattogram for my whole family in one go — four names, one payment. The confirmation was in My Bookings straight away.",
    name: "Nusrat Jahan",
    detail: "Dhaka → Chattogram",
  },
  {
    quote:
      "Being able to compare departure times and fares before signing in saved me a lot of back and forth. Checkout took a couple of minutes.",
    name: "Tanvir Hasan",
    detail: "Dhaka → Sylhet",
  },
  {
    quote:
      "Clear fares in Taka and a simple bKash payment through the gateway. Exactly what I wanted for my weekly trip home.",
    name: "Sadia Islam",
    detail: "Dhaka → Rajshahi",
  },
] as const

/**
 * Photo credits (Wikimedia Commons). CC BY / CC BY-SA require attribution
 * with the licence; images were resized for the web.
 */
export const imageCredits = [
  {
    file: "hero-train.jpg",
    title: "Bangladesh Railway train 05",
    artist: "Wasiul Bahar",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Bangladesh_Railway_train_05.jpg",
  },
  {
    file: "intercity-coach.jpg",
    title: "Intercity Railway Blue",
    artist: "S.M.M.Musabbir Uddin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Intercity_Railway_Blue.jpg",
  },
  {
    file: "station-tracks.jpg",
    title: "Kamalapur Railway Station",
    artist: "S.M.M.Musabbir Uddin",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Kamalapur_Railway_Station_Musabbir.jpg",
  },
  {
    file: "station-platform.jpg",
    title: "Bangladesh Railway train at Parbotipur station",
    artist: "Rafsanahmed",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Bangladesh_Railway_train_at_Parbotipur_station.jpg",
  },
  {
    file: "chattogram.jpg",
    title: "Bangladeshi Boat at Patenga sea beach",
    artist: "Moheen Reeyad",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Bangladeshi_Boat_at_Patenga_sea_beach_(04).jpg",
  },
  {
    file: "sylhet.jpg",
    title: "Malnichora Tea Garden at Sylhet",
    artist: "IqbalHossain",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Malnichora_Tea_Garden_at_Sylhet_01.jpg",
  },
  {
    file: "rajshahi.jpg",
    title: "Sunset at Padma River, Rajshahi",
    artist: "Moheen Reeyad",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Sunset_at_Padma_River,_Rajshahi_(1).jpg",
  },
  {
    file: "khulna.jpg",
    title: "Khulna City View",
    artist: "Asm sultan",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Khulna_City_View.jpg",
  },
] as const
