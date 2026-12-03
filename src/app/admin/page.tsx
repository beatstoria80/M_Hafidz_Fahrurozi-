import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { z } from "zod";
import { loginAdmin, logoutAdmin } from "@/actions/admin";
import { isConstantTimeMatch } from "@/lib/auth";
import { listInvitations } from "@/lib/invitation-repo";

export const metadata: Metadata = {
  title: "Admin Dashboard — Invitation Platform",
  robots: { index: false, follow: false },
};

const ErrorParamSchema = z
  .enum(["invalid_token", "missing_config"])
  .optional()
  .catch(undefined);

interface AdminPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

async function AdminContent({ searchParams }: AdminPageProps) {
  const expectedToken = process.env.ADMIN_TOKEN;
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("inv_admin_session")?.value;

  const isAuthenticated =
    Boolean(expectedToken) &&
    Boolean(sessionCookie) &&
    isConstantTimeMatch(sessionCookie ?? "", expectedToken ?? "");

  const { error } = await searchParams;
  const rawError = Array.isArray(error) ? error[0] : error;
  const errorCode = ErrorParamSchema.parse(rawError);

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-stone-100 p-6">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-stone-900">
            Admin Invitation Platform
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Masukkan token admin untuk mengakses daftar undangan.
          </p>

          {!expectedToken && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
              <code>ADMIN_TOKEN</code> belum dikonfigurasi pada environment server.
            </p>
          )}

          {errorCode === "invalid_token" && (
            <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">
              Token admin tidak valid.
            </p>
          )}

          <form action={loginAdmin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-token"
                className="mb-1 block text-xs font-semibold uppercase text-stone-600"
              >
                Admin Token
              </label>
              <input
                id="admin-token"
                name="token"
                type="password"
                required
                placeholder="Masukkan ADMIN_TOKEN"
                className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-700 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              Masuk Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-stone-500 hover:underline">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const invitations = await listInvitations();

  return (
    <main className="min-h-dvh bg-stone-100 p-6 sm:p-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">
              Dashboard Undangan
            </h1>
            <p className="text-sm text-stone-600">
              Daftar undangan aktif dan total RSVP masuk.
            </p>
          </div>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              Keluar
            </button>
          </form>
        </header>

        <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-6 py-3">Judul</th>
                <th className="px-6 py-3">Slug</th>
                <th className="px-6 py-3">Tipe</th>
                <th className="px-6 py-3">Tema</th>
                <th className="px-6 py-3">RSVP</th>
                <th className="px-6 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {invitations.map((inv) => (
                <tr key={inv.slug}>
                  <td className="px-6 py-4 font-medium text-stone-900">
                    {inv.title}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-stone-600">
                    {inv.slug}
                  </td>
                  <td className="px-6 py-4 text-stone-600">{inv.eventType}</td>
                  <td className="px-6 py-4 text-stone-600">{inv.themeId}</td>
                  <td className="px-6 py-4 tabular-nums text-stone-900">
                    {inv.rsvpCount}
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/${inv.slug}`}
                      className="font-medium text-emerald-700 hover:underline"
                    >
                      Lihat
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}

export default function AdminPage(props: AdminPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-stone-100 p-6 text-sm text-stone-600">
          Memuat dashboard admin...
        </main>
      }
    >
      <AdminContent {...props} />
    </Suspense>
  );
}
