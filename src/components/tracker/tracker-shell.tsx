"use client";

import Link from "next/link";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { Brain, CalendarDays, LayoutDashboard, ListChecks, Route } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/problems", label: "Problems", icon: ListChecks },
  { href: "/roadmap", label: "Roadmap", icon: Route },
  { href: "/revision", label: "Revision", icon: CalendarDays },
  { href: "/patterns", label: "Patterns", icon: Brain },
];

export function TrackerLoadingScreen({ timedOut }: { timedOut: boolean }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-200">
      <div className="max-w-xl rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
        <p className="text-lg font-medium text-white">Loading your workspace...</p>
        {timedOut ? (
          <div className="mt-4 space-y-2 text-sm leading-6 text-slate-300">
            <p>
              Clerk did not finish loading. Open the app at
              {" "}
              <code>http://localhost:3000</code>
              {" "}
              or
              {" "}
              <code>http://127.0.0.1:3000</code>.
            </p>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export function TrackerSignedOutPrompt() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl rounded-[36px] border border-white/10 bg-white/5 p-8 backdrop-blur">
        <div className="space-y-5">
          <p className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
            Sign in required
          </p>
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Open your DSA workspace.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-300">
            Each area now has its own page, so sign in to access your dashboard,
            problems, roadmap, revision queue, and pattern practice.
          </p>
          <div className="flex flex-wrap gap-3">
            <SignUpButton mode="modal">
              <button
                type="button"
                className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Create account
              </button>
            </SignUpButton>
            <SignInButton mode="modal">
              <button
                type="button"
                className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-cyan-400/30"
              >
                Sign in
              </button>
            </SignInButton>
          </div>
        </div>
      </div>
    </main>
  );
}

export function TrackerShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#1d4ed81f,transparent_28%),radial-gradient(circle_at_right,#34d39914,transparent_24%),linear-gradient(180deg,#06111f_0%,#020617_45%,#02030a_100%)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <Link
                href="/"
                className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200"
              >
                DSA Tracker
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-white sm:text-4xl">
                  {title}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-300">
                  {subtitle}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <UserButton />
            </div>
          </div>

          <nav className="mt-6 flex flex-wrap gap-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "border-cyan-400/30 bg-cyan-400/12 text-cyan-100"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/20"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {children}
      </div>
    </main>
  );
}
