import CtaBand from "@/components/home/cta-band"
import Destinations from "@/components/home/destinations"
import FaqPreview from "@/components/home/faq-preview"
import Features from "@/components/home/features"
import Hero from "@/components/home/hero"
import HowItWorks from "@/components/home/how-it-works"
import PopularRoutes from "@/components/home/popular-routes"
import Testimonials from "@/components/home/testimonials"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import { summariseRoutes } from "@/lib/route-summary"
import { fetchTrains } from "@/lib/trains"

/** Routes shown in the "Popular routes" grid. */
const POPULAR_ROUTE_COUNT = 6

export default async function HomePage() {
  // One catalog read feeds both route sections; null (API down) hides the
  // live numbers but the rest of the page still renders.
  const routes = summariseRoutes((await fetchTrains()) ?? [])

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <PopularRoutes routes={routes.slice(0, POPULAR_ROUTE_COUNT)} />
        <HowItWorks />
        <Features />
        <Destinations routes={routes} />
        <Testimonials />
        <FaqPreview />
        <CtaBand />
      </main>
      <SiteFooter />
    </>
  )
}
