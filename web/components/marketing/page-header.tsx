import Image, { type StaticImageData } from "next/image"

/** Title band for the public sub-pages (About, FAQ, Contact, legal). */
export default function PageHeader({
  eyebrow,
  title,
  lead,
  image,
}: {
  eyebrow: string
  title: string
  lead: string
  /** Optional background photo; text stays readable on a navy overlay. */
  image?: StaticImageData
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      {image ? (
        <>
          <Image
            src={image}
            alt=""
            fill
            preload
            placeholder="blur"
            sizes="100vw"
            className="-z-10 object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-navy/80" />
        </>
      ) : null}
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold tracking-[0.18em] text-signal uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl font-heading text-4xl font-extrabold tracking-tight text-balance text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-slate-300 sm:text-lg">
          {lead}
        </p>
      </div>
    </section>
  )
}
