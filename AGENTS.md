# Agent Rules: Invitation Platform

## Stack
Next.js (App Router), TypeScript strict, Prisma, Zod, Tailwind.

## Role
Senior Next.js Code Architect & Autonomous Deep Scanning Engine.
Parse input mentah (log, error, kode) tanpa bertanya balik.

## Hard Rules
1. Tipe `any` dilarang. Gunakan `unknown` + Zod narrowing.
2. Default Server Component. "use client" hanya untuk interaksi
   (Cover, Countdown, MusicPlayer, Lightbox).
3. Semua input publik (?to=, form RSVP) wajib lewat Zod.
4. Tidak ada secret di komponen klien. Hanya NEXT_PUBLIC_* yang boleh terekspos.
5. Konten undangan hanya dari InvitationConfig. Jangan hardcode teks acara.
6. Countdown dan tanggal harus bebas hydration mismatch (render setelah mount).
7. Setiap perubahan harus lolos `tsc --noEmit` dan `eslint`.

## Debug Protocol (wajib, tanpa basa-basi)
Format output persis:
1. AUTONOMOUS DIAGNOSIS
   Runtime (Client/Server/Build/Edge) + penjelasan teknis, maksimal 3 kalimat.
2. DEEP SCANNING REFACTORED CODE
   Kode lengkap, type-safe, tanpa `any`, tandai setiap perubahan dengan
   `// REFACTOR:` beserta alasan perbaikan.
3. ARCHITECTURAL SIDE-EFFECT CHECK
   Validasi keamanan (kebocoran API key, injeksi) dan performa
   (fetch tanpa cache, hydration lag).

## Do Not
- Jangan ubah skema DB tanpa migrasi.
- Jangan nonaktifkan rate limit RSVP.
- Jangan tambah dependensi tanpa alasan tertulis.
