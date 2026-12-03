import Link from "next/link";
import { DUMMY_INVITATIONS } from "@/lib/dummy-data";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-stone-50 px-6 py-16 text-stone-900">
      <div className="w-full max-w-2xl space-y-8 rounded-3xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="space-y-3">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
            Next.js + TypeScript + Prisma + Zod
          </span>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">
            Invitation Platform
          </h1>
          <p className="text-sm leading-relaxed text-stone-600">
            Scaffold platform undangan digital multi-acara (khitanan, pernikahan,
            aqiqah, ulang tahun) dengan validasi Zod, Server Actions, dan tema
            dinamis berbasis <code>InvitationConfig</code>.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold tracking-wider uppercase text-stone-500">
            Pratinjau Data Dummy
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {DUMMY_INVITATIONS.map((inv) => (
              <Link
                key={inv.slug}
                href={`/${inv.slug}?to=Tamu+Kehormatan`}
                className="group rounded-2xl border border-stone-200 p-4 transition hover:border-emerald-700 hover:bg-emerald-50/40"
              >
                <p className="text-xs font-semibold uppercase text-emerald-800">
                  {inv.eventTitle ?? inv.eventType}
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-stone-900">
                  {inv.people.map((p) => p.nickname).join(" & ")}
                </p>
                <p className="mt-1 font-mono text-xs text-stone-500">
                  /{inv.slug}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <footer className="flex flex-wrap items-center gap-4 border-t border-stone-200 pt-5 text-xs font-medium text-stone-600">
          <Link href="/admin" className="hover:text-stone-950 hover:underline">
            Dashboard Admin
          </Link>
          <Link href="/api/health" className="hover:text-stone-950 hover:underline">
            Health Check API
          </Link>
        </footer>
      </div>
    </main>
  );
}
