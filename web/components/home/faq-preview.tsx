import Link from "next/link"
import { ArrowRight } from "lucide-react"
import FaqList from "@/components/marketing/faq-list"
import SectionHeading from "@/components/marketing/section-heading"
import { faqGroups } from "@/lib/site-content"

/** Questions shown on the home page; the full list lives on /faq. */
const PREVIEW_QUESTIONS = [
  "Do I need an account to search for trains?",
  "Can I book tickets for other people?",
  "How do I pay?",
  "What if seats sell out while I am paying?",
  "Can I cancel or change a confirmed booking?",
]

export default function FaqPreview() {
  const allItems = faqGroups.flatMap((group) => group.items)
  const items = PREVIEW_QUESTIONS.flatMap(
    (question) => allItems.find((item) => item.question === question) ?? []
  )

  return (
    <section aria-labelledby="faq-heading" className="py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionHeading
            id="faq-heading"
            eyebrow="FAQ"
            title="Questions before you travel?"
            lead="Quick answers about booking, payment and seats."
          />
          <Link
            href="/faq"
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 dark:text-blue-400"
          >
            Read all questions
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <FaqList items={items} />
      </div>
    </section>
  )
}
