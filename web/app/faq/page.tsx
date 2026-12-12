import type { Metadata } from "next"
import Link from "next/link"
import { Mail } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import FaqList from "@/components/marketing/faq-list"
import PageHeader from "@/components/marketing/page-header"
import { buttonVariants } from "@/components/ui/button"
import { faqGroups } from "@/lib/site-content"

export const metadata: Metadata = {
  title: "FAQ | RAILWAY",
  description:
    "Answers about searching, booking, paying for and managing train tickets on RAILWAY.",
}

function slugOf(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export default function FaqPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Help centre"
          title="Frequently asked questions"
          lead="Everything about searching, booking and paying for your train tickets."
        />

        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[14rem_1fr]">
          <nav
            aria-label="FAQ topics"
            className="lg:sticky lg:top-24 lg:self-start"
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Topics
            </p>
            <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {faqGroups.map((group) => (
                <li key={group.title}>
                  <a
                    href={`#${slugOf(group.title)}`}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {group.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-12">
            {faqGroups.map((group) => (
              <section
                key={group.title}
                id={slugOf(group.title)}
                aria-labelledby={`${slugOf(group.title)}-heading`}
                className="scroll-mt-24"
              >
                <h2
                  id={`${slugOf(group.title)}-heading`}
                  className="mb-4 font-heading text-2xl font-extrabold tracking-tight text-foreground"
                >
                  {group.title}
                </h2>
                <FaqList items={group.items} />
              </section>
            ))}

            <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Still need help?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Our support team answers every day.
                </p>
              </div>
              <Link
                href="/contact"
                className={buttonVariants({ className: "gap-2" })}
              >
                <Mail aria-hidden className="size-4" />
                Contact support
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
