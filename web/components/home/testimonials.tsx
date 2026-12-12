import { Quote } from "lucide-react"
import SectionHeading from "@/components/marketing/section-heading"
import { testimonials } from "@/lib/site-content"

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

/** DUMMY testimonials (see lib/site-content.ts) — replace with real reviews. */
export default function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-card py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          id="testimonials-heading"
          eyebrow="Travellers"
          title="What passengers say"
          align="center"
        />

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <li key={item.name}>
              <figure className="flex h-full flex-col rounded-2xl border border-border bg-background p-6">
                <Quote aria-hidden className="size-7 text-signal" />
                <blockquote className="mt-4 flex-1 leading-relaxed text-foreground">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary dark:text-blue-400"
                  >
                    {initialsOf(item.name)}
                  </span>
                  <span>
                    <span className="block font-semibold text-foreground">
                      {item.name}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {item.detail}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Sample reviews for demonstration.
        </p>
      </div>
    </section>
  )
}
