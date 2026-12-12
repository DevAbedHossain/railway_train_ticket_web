import { cn } from "@/lib/utils"

/** Eyebrow + heading + optional lead, shared by every marketing section. */
export default function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  id?: string
  eyebrow: string
  title: string
  lead?: string
  align?: "left" | "center"
  className?: string
}) {
  return (
    <div
      className={cn(
        align === "center" && "mx-auto text-center",
        "max-w-2xl",
        className
      )}
    >
      <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase dark:text-signal">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-balance text-foreground sm:text-4xl"
      >
        {title}
      </h2>
      {lead ? (
        <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          {lead}
        </p>
      ) : null}
    </div>
  )
}
