import { TriangleAlert } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import PageHeader from "@/components/marketing/page-header"

export type LegalSection = { heading: string; paragraphs: string[] }

/** Shared layout for the Terms and Privacy pages (dummy text, needs legal review). */
export default function LegalPage({
  title,
  lead,
  updated,
  sections,
}: {
  title: string
  lead: string
  updated: string
  sections: LegalSection[]
}) {
  return (
    <>
      <Navbar />
      <main>
        <PageHeader eyebrow="Legal" title={title} lead={lead} />
        <article className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
          <p
            role="note"
            className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-foreground"
          >
            <TriangleAlert
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-amber-600"
            />
            Placeholder text for demonstration. It is not legal advice and must
            be reviewed by a lawyer before launch.
          </p>
          <p className="mt-6 text-sm text-muted-foreground">
            Last updated: {updated}
          </p>
          {sections.map((section, index) => (
            <section key={section.heading} className="mt-10">
              <h2 className="font-heading text-xl font-bold text-foreground">
                {index + 1}. {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 leading-relaxed text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter />
    </>
  )
}
