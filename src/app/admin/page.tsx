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
  retryDatabaseSetup,
  updateGiftAccount,
} from "@/actions/admin";
import { isConstantTimeMatch } from "@/lib/auth";
import { HAFIDZ_INVITATION, PRIMARY_INVITATION_SLUG } from "@/lib/dummy-data";
import {
  getDatabaseStatus,
  getInvitation,
  getRsvps,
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
    "db_ready",
    "db_failed",
  ])
  .optional()
  .catch(undefined);

const CodeParamSchema = z
  .string()
  .regex(/^[A-Za-z0-9_]{1,32}$/)
  .optional()
  .catch(undefined);

const STATUS_MESSAGES: Record<string, string> = {
  replied: "Balasan ucapan tersimpan.",
  media_added: "Aset baru ditambahkan ke galeri.",
  media_removed: "Aset galeri dihapus.",
  gift_added: "Rekening gift ditambahkan.",
  gift_updated: "Rekening gift diperbarui.",
  gift_removed: "Rekening gift dihapus.",
  invalid_input: "Periksa format input (URL harus diawali / atau https://).",
  save_failed: "Gagal menyimpan ke database.",
  db_ready: "Database terhubung dan tabel undangan siap digunakan.",
  db_failed: "Koneksi atau inisialisasi database gagal.",
};

const DB_ERROR_HINTS: Record<string, string> = {
  P1000: "Username atau password di DATABASE_URL tidak valid.",
  P1001: "Server database tidak terjangkau. Jika memakai Supabase di Vercel, gunakan URI Transaction/Session Pooler (*.pooler.supabase.com) bukan host direct db.*.supabase.co, dan pastikan ?sslmode=require aktif.",
  P1017: "Koneksi ditutup oleh server database. Jika memakai Supabase Transaction Pooler (port 6543), pastikan query ?pgbouncer=true&sslmode=require disertakan.",
  P2021: "Tabel database belum ada. Klik tombol Inisialisasi DB di bawah untuk membuat tabel otomatis.",
  DB_TIMEOUT: "Koneksi database timeout (>2.5-5 detik). Pastikan region database dekat dengan Vercel atau database tidak sedang sleep.",
  PrismaClientInitializationError: "Prisma gagal inisialisasi koneksi. Periksa format string DATABASE_URL di Environment Variables Vercel.",
};

function describeDbErrorHint(code: string): string {
  return (
    DB_ERROR_HINTS[code] ??
    "Periksa kembali format DATABASE_URL di Environment Variables Vercel (pastikan postgresql://... dan ?sslmode=require)."
  );
}

interface AdminPageProps {
  searchParams: Promise<{
    error?: string | string[];
    status?: string | string[];
    code?: string | string[];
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

  const { error, status, code } = await searchParams;
  const rawError = Array.isArray(error) ? error[0] : error;
  const errorCode = ErrorParamSchema.parse(rawError);
  const rawStatus = Array.isArray(status) ? status[0] : status;
  const statusCode = StatusParamSchema.parse(rawStatus);
  const rawCode = Array.isArray(code) ? code[0] : code;
  const detailCode = CodeParamSchema.parse(rawCode);

  if (!isAuthenticated) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col justify-center bg-[#07051a] px-5 py-8 text-white">
        <div className="rounded-3xl border border-white/15 bg-black/30 p-6 backdrop-blur-md">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-amber-300">
            Admin
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Login Dashboard
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            Masuk untuk balas ucapan, tambah foto/video, dan edit rekening Gift.
          </p>

          {!expectedToken && (
            <p className="mt-4 rounded-2xl border border-amber-400/35 bg-amber-500/15 p-3 text-xs text-amber-200">
              <code>ADMIN_TOKEN</code> belum diisi di server Vercel.
            </p>
          )}

          {errorCode === "invalid_token" && (
            <p className="mt-4 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs text-rose-200">
              Token admin tidak sesuai.
            </p>
          )}

          <form action={loginAdmin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-token"
                className="mb-1.5 block text-[11px] font-bold tracking-wider uppercase text-amber-200"
              >
                Token Admin
              </label>
              <input
                id="admin-token"
                name="token"
                type="password"
                required
                placeholder="Masukkan token"
                className="min-h-[46px] w-full rounded-2xl border border-white/20 bg-black/35 px-4 text-sm text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[46px] w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 text-sm font-bold text-slate-950 transition active:scale-[0.98]"
            >
              Masuk
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/?open=1"
              className="text-xs font-medium text-amber-200 hover:underline"
            >
              Kembali ke Undangan
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const [dbStatus, primaryInv, wishesSummary] = await Promise.all([
    getDatabaseStatus(),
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

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[430px] space-y-5 bg-[#07051a] px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] text-white">
      {/* Minimalist Mobile Header */}
      <header className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-300">
            Admin Panel
          </p>
          <h1 className="font-serif text-lg font-semibold text-white">
            Undangan Hafidz
          </h1>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            href="/?open=1"
            className="inline-flex min-h-[34px] items-center rounded-full border border-white/20 bg-white/5 px-3 text-[11px] font-semibold text-amber-200 active:scale-95"
          >
            Undangan
          </Link>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="min-h-[34px] rounded-full border border-rose-400/35 bg-rose-500/15 px-3 text-[11px] font-semibold text-rose-200 active:scale-95"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>

      {dbStatus.state === "connected" && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-[11px] text-emerald-200">
          <span>Database PostgreSQL aktif — perubahan tersimpan permanen.</span>
        </div>
      )}

      {dbStatus.state === "not-configured" && (
        <div className="space-y-2 rounded-2xl border border-amber-300/35 bg-amber-400/10 px-3.5 py-3 text-[11px] leading-relaxed text-amber-100">
          <p className="font-semibold text-amber-300">
            Mode Preview: <code>DATABASE_URL</code> belum diisi
          </p>
          <p className="text-amber-100/85">
            Agar data ucapan, galeri, dan rekening Gift tersimpan permanen di Vercel:
          </p>
          <ol className="list-inside list-decimal space-y-0.5 text-amber-100/85">
            <li>Buat PostgreSQL gratis (Neon / Supabase / Vercel Postgres).</li>
            <li>
              Salin connection string ke Vercel → Settings → Environment Variables sebagai{" "}
              <code>DATABASE_URL</code>.
            </li>
            <li>Redeploy Vercel (tabel dibuat otomatis saat koneksi pertama).</li>
          </ol>
        </div>
      )}

      {dbStatus.state === "error" && (
        <div className="space-y-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-3 text-[11px] leading-relaxed text-rose-100">
          <p className="font-semibold text-rose-200">
            Koneksi Database Bermasalah (<code>{dbStatus.code}</code>)
          </p>
          <p className="text-rose-100/85">{describeDbErrorHint(dbStatus.code)}</p>
          <form action={retryDatabaseSetup}>
            <button
              type="submit"
              className="min-h-[36px] rounded-full bg-rose-300 px-3.5 text-[11px] font-bold text-slate-950 transition active:scale-95"
            >
              Inisialisasi Tabel & Cek Koneksi DB
            </button>
          </form>
        </div>
      )}

      {statusCode && STATUS_MESSAGES[statusCode] && (
        <p
          className={`rounded-2xl border px-3.5 py-2.5 text-xs font-medium ${
            statusCode === "invalid_input" ||
            statusCode === "save_failed" ||
            statusCode === "db_failed"
              ? "border-rose-400/35 bg-rose-500/15 text-rose-200"
              : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
          }`}
        >
          {STATUS_MESSAGES[statusCode]}
          {detailCode ? ` (kode: ${detailCode})` : ""}
        </p>
      )}

      {/* 1. Mobile Wishes & Replies */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-semibold text-amber-200">
            Balas Ucapan
          </h2>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-white/80">
            {wishesSummary.counts.total}
          </span>
        </div>

        {wishesSummary.items.length === 0 ? (
          <p className="py-3 text-center text-xs text-white/60">
            Belum ada ucapan masuk.
          </p>
        ) : (
          <div className="space-y-2.5">
            {wishesSummary.items.map((wish) => {
              const currentReply = wishReplies[wish.id];
              return (
                <article
                  key={wish.id}
                  className="space-y-2 rounded-2xl border border-white/10 bg-black/30 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-serif text-sm font-semibold text-white">
                      {wish.name}
                    </p>
                    <span className="text-[10px] text-white/50">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "numeric",
                        month: "short",
                        timeZone: "Asia/Jakarta",
                      }).format(wish.createdAt)}
                    </span>
                  </div>
                  {wish.message && (
                    <p className="text-xs leading-relaxed text-white/85">
                      {wish.message}
                    </p>
                  )}
                  {currentReply && (
                    <p className="rounded-xl bg-amber-300/10 px-2.5 py-1.5 text-[11px] text-amber-100">
                      <strong className="text-amber-300">Balasan: </strong>
                      {currentReply.reply}
                    </p>
                  )}
                  <form action={replyToWish} className="flex gap-1.5">
                    <input type="hidden" name="slug" value={activeInv.slug} />
                    <input type="hidden" name="wishId" value={wish.id} />
                    <input
                      name="reply"
                      type="text"
                      required
                      maxLength={500}
                      defaultValue={currentReply?.reply ?? ""}
                      placeholder="Balas..."
                      className="min-h-[38px] min-w-0 flex-1 rounded-full border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] shrink-0 rounded-full bg-amber-300 px-3.5 text-xs font-bold text-slate-950 active:scale-95"
                    >
                      Kirim
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Mobile Gallery Photo & Video Manager */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-semibold text-amber-200">
            Galeri Foto & Video
          </h2>
          <span className="text-[11px] text-white/65 tabular-nums">
            {photoAssets.length} Foto • {videoAssets.length} Video
          </span>
        </div>

        <form action={addGalleryMedia} className="space-y-2.5">
          <input type="hidden" name="slug" value={activeInv.slug} />
          <div className="grid grid-cols-3 gap-2">
            <select
              name="type"
              aria-label="Tipe aset"
              className="min-h-[42px] rounded-xl border border-white/15 bg-[#090720] px-2.5 text-xs text-white focus:border-amber-300 focus:outline-none"
            >
              <option value="photo">Photo</option>
              <option value="video">Video</option>
            </select>
            <input
              name="caption"
              type="text"
              maxLength={120}
              placeholder="Caption (opsional)"
              className="col-span-2 min-h-[42px] rounded-xl border border-white/15 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
          </div>
          <input
            name="url"
            type="text"
            required
            placeholder="URL https://... atau /nama-file"
            className="min-h-[42px] w-full rounded-xl border border-white/15 bg-black/35 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[42px] w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-xs font-bold text-slate-950 active:scale-[0.98]"
          >
            + Tambah ke Galeri
          </button>
        </form>

        <details className="rounded-2xl border border-white/10 bg-black/25 p-3">
          <summary className="cursor-pointer text-xs font-semibold text-white/90">
            Daftar Foto ({photoAssets.length})
          </summary>
          <ul className="mt-2.5 max-h-48 space-y-2 overflow-y-auto">
            {photoAssets.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs"
              >
                <span className="min-w-0 truncate text-white/90">
                  {item.caption ?? item.url}
                </span>
                <form action={removeGalleryMedia}>
                  <input type="hidden" name="slug" value={activeInv.slug} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full border border-rose-400/35 px-2.5 py-1 text-[10px] font-semibold text-rose-200"
                  >
                    Hapus
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </details>

        <details className="rounded-2xl border border-white/10 bg-black/25 p-3">
          <summary className="cursor-pointer text-xs font-semibold text-white/90">
            Daftar Video ({videoAssets.length})
          </summary>
          <ul className="mt-2.5 max-h-48 space-y-2 overflow-y-auto">
            {videoAssets.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs"
              >
                <span className="min-w-0 truncate text-white/90">
                  {item.caption ?? item.url}
                </span>
                <form action={removeGalleryMedia}>
                  <input type="hidden" name="slug" value={activeInv.slug} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full border border-rose-400/35 px-2.5 py-1 text-[10px] font-semibold text-rose-200"
                  >
                    Hapus
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      </section>

      {/* 3. Mobile Gift / Angpao Bank Accounts */}
      <section className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-semibold text-amber-200">
            Rekening Gift
          </h2>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-white/80">
            {giftList.length}
          </span>
        </div>

        <ul className="space-y-3">
          {giftList.map((gift) => (
            <li
              key={gift.id}
              className="space-y-2.5 rounded-2xl border border-white/10 bg-black/30 p-3 text-xs"
            >
              <form action={updateGiftAccount} className="space-y-2">
                <input type="hidden" name="slug" value={activeInv.slug} />
                <input type="hidden" name="itemId" value={gift.id} />
                <input
                  name="bankName"
                  type="text"
                  required
                  maxLength={40}
                  defaultValue={gift.bankName}
                  placeholder="Nama Bank / E-Wallet"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white focus:border-amber-300 focus:outline-none"
                />
                <input
                  name="accountNumber"
                  type="text"
                  required
                  minLength={4}
                  maxLength={40}
                  defaultValue={gift.accountNumber}
                  placeholder="Nomor Rekening"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 font-mono text-xs text-white focus:border-amber-300 focus:outline-none"
                />
                <input
                  name="accountHolder"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  defaultValue={gift.accountHolder}
                  placeholder="Atas Nama"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white focus:border-amber-300 focus:outline-none"
                />
                <input
                  name="note"
                  type="text"
                  maxLength={160}
                  defaultValue={gift.note ?? ""}
                  placeholder="Catatan (opsional)"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[40px] w-full rounded-full bg-amber-300 text-xs font-bold text-slate-950 active:scale-[0.98]"
                >
                  Simpan Rekening
                </button>
              </form>
              <form action={removeGiftAccount}>
                <input type="hidden" name="slug" value={activeInv.slug} />
                <input type="hidden" name="itemId" value={gift.id} />
                <button
                  type="submit"
                  className="min-h-[36px] w-full rounded-full border border-rose-400/30 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/15"
                >
                  Hapus Rekening
                </button>
              </form>
            </li>
          ))}
        </ul>

        <details className="rounded-2xl border border-dashed border-white/20 bg-black/20 p-3">
          <summary className="cursor-pointer text-xs font-semibold text-amber-200">
            + Tambah Rekening Baru
          </summary>
          <form action={addGiftAccount} className="mt-3 space-y-2">
            <input type="hidden" name="slug" value={activeInv.slug} />
            <input
              name="bankName"
              type="text"
              required
              maxLength={40}
              placeholder="Nama Bank / E-Wallet"
              className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
            <input
              name="accountNumber"
              type="text"
              required
              minLength={4}
              maxLength={40}
              placeholder="Nomor Rekening"
              className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 font-mono text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
            <input
              name="accountHolder"
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder="Atas Nama"
              className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
            <input
              name="note"
              type="text"
              maxLength={160}
              placeholder="Catatan (opsional)"
              className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[40px] w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-xs font-bold text-slate-950"
            >
              Simpan Rekening Baru
            </button>
          </form>
        </details>
      </section>
    </main>
  );
}

export default function AdminPage(props: AdminPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh w-full max-w-[430px] items-center justify-center bg-[#07051a] p-6 text-xs text-white/75">
          Memuat admin...
        </main>
      }
    >
      <AdminContent {...props} />
    </Suspense>
  );
}
