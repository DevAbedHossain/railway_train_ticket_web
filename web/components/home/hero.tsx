import Image from "next/image"
import { CalendarCheck, ReceiptText, ShieldCheck } from "lucide-react"
import TrainSearchForm from "@/components/home/train-search-form"
import heroTrain from "@/public/images/hero-train.jpg"

const trustItems = [
  { icon: ShieldCheck, label: "Secure SSLCommerz payment" },
  { icon: ReceiptText, label: "Clear fares in Taka" },
  { icon: CalendarCheck, label: "Book for the whole group" },
] as const

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading">
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="order-1 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase dark:text-signal">
              Intercity trains across Bangladesh
            </p>
            <h1
              id="hero-heading"
              className="mt-4 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.5rem]"
            >
              Your Journey Starts Here.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
              Compare departure times, fares and remaining seats on routes from
              Dhaka to Chattogram, Sylhet, Rajshahi, Khulna and beyond — then
              book for everyone travelling in one checkout.
            </p>
          </div>

          <div className="order-4 lg:order-2 lg:col-span-6">
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-border bg-navy shadow-[0_16px_36px_-24px_rgba(16,28,44,0.45)]">
              <Image
                src={heroTrain}
                alt="A Bangladesh Railway intercity locomotive pulling green passenger coaches"
                fill
                preload
                placeholder="blur"
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="order-2 lg:order-3 lg:col-span-12">
            <TrainSearchForm />
          </div>

          <ul className="order-3 flex flex-wrap items-center gap-x-6 gap-y-3 lg:order-4 lg:col-span-12">
            {trustItems.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground"
              >
                <Icon aria-hidden className="size-4 text-signal" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
