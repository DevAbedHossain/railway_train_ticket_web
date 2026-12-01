"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Menu, TrainFront, X } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/find-trains", label: "Find Trains" },
  { href: "/my-bookings", label: "My Bookings" },
] as const

const activePath = "/"

function navLinkClasses(isActive: boolean) {
  return cn(
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
    isActive
      ? "text-foreground font-semibold"
      : "text-muted-foreground hover:text-foreground"
  )
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <TrainFront aria-hidden className="size-6 text-primary" />
          <span className="font-heading text-lg font-extrabold tracking-[0.02em] text-foreground">
            RAILWAY
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={link.href === activePath ? "page" : undefined}
                  className={navLinkClasses(link.href === activePath)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: "ghost", size: "lg" })}
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className={buttonVariants({
              variant: "default",
              size: "lg",
              className: "h-10 px-4 font-semibold",
            })}
          >
            Get Started
          </Link>
        </div>

        <Button
          variant="ghost"
          size="icon-lg"
          className="lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </Button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-border bg-card lg:hidden">
          <nav aria-label="Mobile" className="mx-auto max-w-6xl px-5 py-4 sm:px-6">
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={link.href === activePath ? "page" : undefined}
                    className={cn(navLinkClasses(link.href === activePath), "block py-2.5")}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-3 border-t border-border pt-4">
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "ghost", size: "lg" })}
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({
                    variant: "default",
                    size: "lg",
                    className: "h-10 flex-1 px-4 font-semibold",
                  })
                )}
                onClick={() => setMenuOpen(false)}
              >
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
