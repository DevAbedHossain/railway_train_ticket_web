"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, LogOut, Menu, TrainFront, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { publicNavLinks as navLinks } from "@/lib/site-content"
import { cn } from "@/lib/utils"

/** Role label shown to the user (server-persisted value only, never chosen here). */
const roleLabels: Record<string, string> = {
  PASSENGER: "Passenger",
  OPERATOR: "Operator",
  ADMIN: "Admin",
}

function initialsOf(name: string | undefined | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
}

function navLinkClasses(isActive: boolean) {
  return cn(
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
    isActive
      ? "font-semibold text-foreground"
      : "text-muted-foreground hover:text-foreground"
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const signedIn = Boolean(user)

  useEffect(() => {
    if (!menuOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  const roleLabel = user?.role ? (roleLabels[user.role] ?? user.role) : null

  const accountActions = signedIn ? (
    <>
      <Link
        href="/dashboard"
        className={buttonVariants({ variant: "ghost", size: "lg" })}
        onClick={() => setMenuOpen(false)}
      >
        <LayoutDashboard aria-hidden className="size-4" />
        Dashboard
      </Link>
      <Button variant="outline" size="lg" onClick={handleSignOut}>
        <LogOut aria-hidden className="size-4" />
        Sign Out
      </Button>
    </>
  ) : (
    <>
      <Link
        href="/sign-in"
        className={buttonVariants({ variant: "ghost", size: "lg" })}
        onClick={() => setMenuOpen(false)}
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
        onClick={() => setMenuOpen(false)}
      >
        Get Started
      </Link>
    </>
  )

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
            {navLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={navLinkClasses(isActive)}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isPending ? (
            <>
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-10 w-20 rounded-lg" />
            </>
          ) : signedIn ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <Avatar size="sm">
                  {user?.image ? <AvatarImage src={user.image} alt="" /> : null}
                  <AvatarFallback>{initialsOf(user?.name)}</AvatarFallback>
                </Avatar>
                <span className="flex flex-col items-start leading-tight">
                  <span className="max-w-32 truncate text-sm font-semibold text-foreground">
                    {user?.name}
                  </span>
                  {roleLabel ? (
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {roleLabel}
                    </span>
                  ) : null}
                </span>
              </Link>
              <Button variant="outline" size="lg" onClick={handleSignOut}>
                <LogOut aria-hidden className="size-4" />
                Sign Out
              </Button>
            </>
          ) : (
            accountActions
          )}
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
        <div
          id="mobile-menu"
          className="border-t border-border bg-card lg:hidden"
        >
          <nav
            aria-label="Mobile"
            className="mx-auto max-w-6xl px-5 py-4 sm:px-6"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(navLinkClasses(isActive), "block py-2.5")}
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="mt-3 border-t border-border pt-4">
              {signedIn && user ? (
                <div className="flex items-center gap-3">
                  <Avatar size="sm">
                    {user.image ? (
                      <AvatarImage src={user.image} alt="" />
                    ) : null}
                    <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col leading-tight">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </span>
                    {roleLabel ? (
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {roleLabel}
                      </span>
                    ) : null}
                  </span>
                </div>
              ) : null}

              <div className="mt-3 flex items-center gap-3">
                {accountActions}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
