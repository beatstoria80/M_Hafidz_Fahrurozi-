import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { z } from "zod";
import {
  addGalleryMedia,
  addGiftAccount,
  loginAdmin,
  logoutAdmin,
  removeGalleryMedia,
  removeGiftAccount,
  replyToWish,
  updateGiftAccount,
} from "@/actions/admin";
import { isConstantTimeMatch } from "@/lib/auth";
import { HAFIDZ_INVITATION, PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import {
  getInvitation,
  getRsvps,
  listInvitations,
} from "@/lib/invitation-repo";

export const metadata: Metadata = {
  title: "Admin Dashboard — Walimatul Khitan Hafidz",
  robots: { index: false, follow: false },
};

const ErrorParamSchema = z
  .enum(["invalid_token", "missing_config"])
  .optional()
  .catch(undefined);

const StatusParamSchema = z
  .enum([
    "replied",
    "media_added",
    "media_removed",
    "gift_added",
    "gift_updated",
    "gift_removed",
    "invalid_input",
    "save_failed",
  ])
  .optional()
  .catch(undefined);

const STATUS_MESSAGES: Record<string, string> = {
  replied: "Balasan ucapan berhasil disimpan.",
  media_added: "Foto/video baru berhasil ditambahkan ke galeri.",
  media_removed: "Aset galeri berhasil dihapus.",
  gift_added: "Data rekening gift berhasil ditambahkan.",
  gift_updated: "Data rekening gift berhasil diperbarui.",
  gift_removed: "Data rekening gift berhasil dihapus.",
  invalid_input: "Periksa kembali format input (URL harus diawali / atau https://).",
  save_failed: "Gagal menyimpan perubahan konfigurasi.",
};

interface AdminPageProps {
  searchParams: Promise<{
    error?: string | string[];
    status?: string | string[];
  }>;
}

async function AdminContent({ searchParams }: AdminPageProps) {
  const expectedToken = process.env.ADMIN_TOKEN;
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("inv_admin_session")?.value;

  const isAuthenticated =
    Boolean(expectedToken) &&
    Boolean(sessionCookie) &&
    isConstantTimeMatch(sessionCookie ?? "", expectedToken ?? "");

  const { error, status } = await searchParams;
  const rawError = Array.isArray(error) ? error[0] : error;
  const errorCode = ErrorParamSchema.parse(rawError);
  const rawStatus = Array.isArray(status) ? status[0] : status;
  const statusCode = StatusParamSchema.parse(rawStatus);

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#07051a] p-5 text-white">
        <div className="w-full max-w-md rounded-3xl border border-amber-300/35 bg-[#0e0b2e]/95 p-7 shadow-2xl">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-amber-300">
            Space Control
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Login Admin
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-white/75">
            Masuk untuk membalas ucapan tamu, menambah foto/video galeri, dan mengatur rekening Gift.
          </p>

          {!expectedToken && (
            <p className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/15 p-3 text-xs text-amber-200">
              <code>ADMIN_TOKEN</code> belum dikonfigurasi pada Environment Variables server.
            </p>
          )}

          {errorCode === "invalid_token" && (
            <p className="mt-4 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs text-rose-200">
              Token admin tidak valid.
            </p>
          )}

          <form action={loginAdmin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-token"
                className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-amber-200"
              >
                Admin Token
              </label>
              <input
                id="admin-token"
                name="token"
                type="password"
                required
                placeholder="Masukkan ADMIN_TOKEN"
                className="min-h-[46px] w-full rounded-2xl border border-white/20 bg-black/35 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-amber-300 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[46px] w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:opacity-95"
            >
              Masuk Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/?open=1"
              className="text-xs font-medium text-amber-200 hover:underline"
            >
              ← Kembali ke Undangan
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const [invitations, primaryInv, wishesSummary] = await Promise.all([
    listInvitations(),
    getInvitation(PRIMARY_INVITATION_SLUG),
    getRsvps(PRIMARY_INVITATION_SLUG, 1, 50),
  ]);

  const activeInv = primaryInv ?? HAFIDZ_INVITATION;
  const mediaList =
    activeInv.galleryMedia && activeInv.galleryMedia.length > 0
      ? activeInv.galleryMedia
      : (HAFIDZ_INVITATION.galleryMedia ?? []);
  const photoAssets = mediaList.filter((m) => m.type === "photo");
  const videoAssets = mediaList.filter((m) => m.type === "video");
  const giftList = activeInv.gifts ?? HAFIDZ_INVITATION.gifts ?? [];
  const wishReplies = activeInv.wishReplies ?? {};
  const hasDatabase = Boolean(
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
  );

  return (
    <main className="min-h-dvh bg-[#07051a] px-4 py-6 text-white sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-300/35 bg-[#0e0b2e]/95 p-5 shadow-xl">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-amber-300">
              Admin Panel
            </p>
            <h1 className="font-serif text-2xl font-semibold text-white">
              Dashboard Undangan Hafidz
            </h1>
            <p className="mt-0.5 text-xs text-white/75">
              Balas ucapan tamu, unggah URL foto/video galeri, dan kelola rekening Gift.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/?open=1"
              className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-white/10"
            >
              Lihat Undangan
            </Link>
            <form action={logoutAdmin}>
              <button
                type="submit"
                className="rounded-full border border-rose-400/35 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                Keluar
              </button>
            </form>
          </div>
        </header>

        {!hasDatabase && (
          <div className="rounded-2xl border border-amber-300/35 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
            <strong>Mode Preview (Tanpa Database):</strong> <code>DATABASE_URL</code> belum diatur di Vercel, sehingga perubahan hanya tersimpan sementara di memori server. Tambahkan PostgreSQL <code>DATABASE_URL</code> agar balasan ucapan, aset baru, dan rekening tersimpan permanen.
          </div>
        )}

        {statusCode && STATUS_MESSAGES[statusCode] && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs font-medium ${
              statusCode === "invalid_input" || statusCode === "save_failed"
                ? "border-rose-400/35 bg-rose-500/15 text-rose-200"
                : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {STATUS_MESSAGES[statusCode]}
          </div>
        )}

        {/* Section 1: Reply to Guest Wishes */}
        <section className="rounded-3xl border border-white/15 bg-[#0e0b2e]/90 p-5 shadow-xl">
          <h2 className="font-serif text-lg font-semibold text-amber-200">
            Balas Ucapan Tamu ({wishesSummary.counts.total})
          </h2>
          <div className="mt-4 space-y-3">
            {wishesSummary.items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/15 p-4 text-center text-xs text-white/65">
                Belum ada ucapan tamu yang masuk.
              </p>
            ) : (
              wishesSummary.items.map((wish) => {
                const currentReply = wishReplies[wish.id];
                return (
                  <article
                    key={wish.id}
                    className="rounded-2xl border border-white/10 bg-black/25 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-serif text-sm font-semibold text-white">
                        {wish.name}
                      </p>
                      <span className="text-[11px] text-white/55">
                        {new Intl.DateTimeFormat("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Jakarta",
                        }).format(wish.createdAt)}
                      </span>
                    </div>
                    {wish.message && (
                      <p className="mt-1 text-xs leading-relaxed text-white/85">
                        {wish.message}
                      </p>
                    )}

                    {currentReply && (
                      <div className="mt-2.5 rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs text-amber-100">
                        <span className="font-bold text-amber-300">
                          Balasan Admin:{" "}
                        </span>
                        {currentReply.reply}
                      </div>
                    )}

                    <form action={replyToWish} className="mt-3 flex gap-2">
                      <input
                        type="hidden"
                        name="slug"
                        value={activeInv.slug}
                      />
                      <input type="hidden" name="wishId" value={wish.id} />
                      <input
                        name="reply"
                        type="text"
                        required
                        maxLength={500}
                        defaultValue={currentReply?.reply ?? ""}
                        placeholder="Tulis balasan ucapan..."
                        className="min-h-[40px] flex-1 rounded-full border border-white/20 bg-black/35 px-4 py-1.5 text-xs text-white placeholder:text-white/45 focus:border-amber-300 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] rounded-full bg-amber-300 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-200"
                      >
                        {currentReply ? "Ubah Balasan" : "Balas"}
                      </button>
                    </form>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Section 2: Manage Gallery Photos & Videos */}
        <section className="rounded-3xl border border-white/15 bg-[#0e0b2e]/90 p-5 shadow-xl">
          <h2 className="font-serif text-lg font-semibold text-amber-200">
            Kelola Galeri Photo & Video
          </h2>
          <p className="mt-0.5 text-xs text-white/70">
            Tambahkan URL gambar atau video baru (<code>https://...</code> atau path lokal <code>/nama-file</code>). Foto dan video otomatis dipisahkan ke kartu poker masing-masing.
          </p>

          <form
            action={addGalleryMedia}
            className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 sm:grid-cols-12"
          >
            <input type="hidden" name="slug" value={activeInv.slug} />
            <div className="sm:col-span-3">
              <label
                htmlFor="media-type"
                className="mb-1 block text-[11px] font-bold uppercase text-white/75"
              >
                Tipe Aset
              </label>
              <select
                id="media-type"
                name="type"
                className="min-h-[42px] w-full rounded-xl border border-white/20 bg-[#090720] px-3 text-xs text-white focus:border-amber-300 focus:outline-none"
              >
                <option value="photo">Photo</option>
                <option value="video">Video</option>
              </select>
            </div>
            <div className="sm:col-span-5">
              <label
                htmlFor="media-url"
                className="mb-1 block text-[11px] font-bold uppercase text-white/75"
              >
                URL Photo / Video
              </label>
              <input
                id="media-url"
                name="url"
                type="text"
                required
                placeholder="https://... atau /video.mp4"
                className="min-h-[42px] w-full rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <label
                htmlFor="media-caption"
                className="mb-1 block text-[11px] font-bold uppercase text-white/75"
              >
                Caption (Opsional)
              </label>
              <input
                id="media-caption"
                name="caption"
                type="text"
                maxLength={120}
                placeholder="Judul momen..."
                className="min-h-[42px] w-full rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-12">
              <button
                type="submit"
                className="min-h-[42px] w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2 text-xs font-bold text-slate-950 hover:opacity-95 sm:w-auto"
              >
                + Tambah ke Galeri
              </button>
            </div>
          </form>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-bold tracking-wider uppercase text-amber-300">
                ♠ Aset Photo ({photoAssets.length})
              </h3>
              <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {photoAssets.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {item.caption ?? item.url}
                      </p>
                      <p className="truncate text-[10px] text-white/55">
                        {item.url}
                      </p>
                    </div>
                    <form action={removeGalleryMedia}>
                      <input type="hidden" name="slug" value={activeInv.slug} />
                      <input type="hidden" name="itemId" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-rose-400/35 px-2.5 py-1 text-[10px] font-semibold text-rose-200 hover:bg-rose-500/20"
                      >
                        Hapus
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold tracking-wider uppercase text-sky-300">
                ★ Aset Video ({videoAssets.length})
              </h3>
              <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {videoAssets.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {item.caption ?? item.url}
                      </p>
                      <p className="truncate text-[10px] text-white/55">
                        {item.url}
                      </p>
                    </div>
                    <form action={removeGalleryMedia}>
                      <input type="hidden" name="slug" value={activeInv.slug} />
                      <input type="hidden" name="itemId" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-rose-400/35 px-2.5 py-1 text-[10px] font-semibold text-rose-200 hover:bg-rose-500/20"
                      >
                        Hapus
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Manage Gift / Angpao Bank Accounts */}
        <section className="rounded-3xl border border-white/15 bg-[#0e0b2e]/90 p-5 shadow-xl">
          <h2 className="font-serif text-lg font-semibold text-amber-200">
            Kelola Rekening Gift / Angpao ({giftList.length})
          </h2>

          <form
            action={addGiftAccount}
            className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 sm:grid-cols-2"
          >
            <input type="hidden" name="slug" value={activeInv.slug} />
            <input
              name="bankName"
              type="text"
              required
              maxLength={40}
              placeholder="Nama Bank / E-Wallet (cth: Bank BCA)"
              className="min-h-[42px] rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/45 focus:border-amber-300 focus:outline-none"
            />
            <input
              name="accountNumber"
              type="text"
              required
              minLength={4}
              maxLength={40}
              placeholder="Nomor Rekening"
              className="min-h-[42px] rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/45 focus:border-amber-300 focus:outline-none"
            />
            <input
              name="accountHolder"
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder="Atas Nama"
              className="min-h-[42px] rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/45 focus:border-amber-300 focus:outline-none"
            />
            <input
              name="note"
              type="text"
              maxLength={160}
              placeholder="Catatan (opsional)"
              className="min-h-[42px] rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/45 focus:border-amber-300 focus:outline-none"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-amber-300 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-200"
              >
                + Tambah Rekening Gift
              </button>
            </div>
          </form>

          <ul className="mt-4 space-y-3">
            {giftList.map((gift) => (
              <li
                key={gift.id}
                className="rounded-2xl border border-white/10 bg-black/25 p-4 text-xs"
              >
                <form
                  action={updateGiftAccount}
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  <input type="hidden" name="slug" value={activeInv.slug} />
                  <input type="hidden" name="itemId" value={gift.id} />
                  <div>
                    <label
                      htmlFor={`gift-bank-${gift.id}`}
                      className="mb-1 block text-[10px] font-bold uppercase text-amber-300"
                    >
                      Bank / E-Wallet
                    </label>
                    <input
                      id={`gift-bank-${gift.id}`}
                      name="bankName"
                      type="text"
                      required
                      maxLength={40}
                      defaultValue={gift.bankName}
                      className="min-h-[40px] w-full rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`gift-num-${gift.id}`}
                      className="mb-1 block text-[10px] font-bold uppercase text-amber-300"
                    >
                      Nomor Rekening
                    </label>
                    <input
                      id={`gift-num-${gift.id}`}
                      name="accountNumber"
                      type="text"
                      required
                      minLength={4}
                      maxLength={40}
                      defaultValue={gift.accountNumber}
                      className="min-h-[40px] w-full rounded-xl border border-white/20 bg-black/35 px-3 font-mono text-xs text-white focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`gift-holder-${gift.id}`}
                      className="mb-1 block text-[10px] font-bold uppercase text-amber-300"
                    >
                      Atas Nama
                    </label>
                    <input
                      id={`gift-holder-${gift.id}`}
                      name="accountHolder"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      defaultValue={gift.accountHolder}
                      className="min-h-[40px] w-full rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`gift-note-${gift.id}`}
                      className="mb-1 block text-[10px] font-bold uppercase text-amber-300"
                    >
                      Catatan
                    </label>
                    <input
                      id={`gift-note-${gift.id}`}
                      name="note"
                      type="text"
                      maxLength={160}
                      defaultValue={gift.note ?? ""}
                      placeholder="Catatan (opsional)"
                      className="min-h-[40px] w-full rounded-xl border border-white/20 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1 sm:col-span-2">
                    <button
                      type="submit"
                      className="min-h-[38px] rounded-full bg-amber-300 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-200"
                    >
                      Simpan Perubahan
                    </button>
                  </div>
                </form>
                <form action={removeGiftAccount} className="mt-2">
                  <input type="hidden" name="slug" value={activeInv.slug} />
                  <input type="hidden" name="itemId" value={gift.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-rose-400/35 px-3 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20"
                  >
                    Hapus Rekening
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>

        {/* Overview Table */}
        <section className="overflow-hidden rounded-3xl border border-white/15 bg-[#0e0b2e]/90 shadow-xl">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-white/10 bg-black/30 text-[11px] uppercase text-amber-200">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Ucapan</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {invitations.map((inv) => (
                <tr key={inv.slug}>
                  <td className="px-4 py-3 font-medium text-white">
                    {inv.title}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-white/70">
                    {inv.slug}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-white">
                    {inv.rsvpCount}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/${inv.slug}?open=1`}
                      className="font-semibold text-amber-300 hover:underline"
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
        <main className="flex min-h-dvh items-center justify-center bg-[#07051a] p-6 text-sm text-white/75">
          Memuat dashboard admin...
        </main>
      }
    >
      <AdminContent {...props} />
    </Suspense>
  );
}
