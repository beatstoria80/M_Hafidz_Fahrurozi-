import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db: PrismaClient = globalForPrisma.prisma ?? new PrismaClient();
globalForPrisma.prisma = db;

const DEFAULT_DB_TIMEOUT_MS = 2500;
let schemaInitPromise: Promise<void> | null = null;

export function hasDatabaseUrl(): boolean {
  return Boolean(
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
  );
}

export function extractSafeDbErrorCode(error: unknown): string {
  if (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }
  if (error instanceof Error) {
    if (error.message === "DB_TIMEOUT") return "DB_TIMEOUT";
    if (error.name) return error.name;
  }
  return "UNKNOWN";
}

export function isMissingTableError(error: unknown): boolean {
  const code = extractSafeDbErrorCode(error);
  if (code === "P2021" || code === "P2022") return true;
  if (error instanceof Error && /does not exist/i.test(error.message)) {
    return true;
  }
  return false;
}

export async function withDbTimeout<T>(
  promise: Promise<T>,
  timeoutMs = DEFAULT_DB_TIMEOUT_MS
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DB_TIMEOUT")), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function ensureDatabaseSchema(): Promise<void> {
  if (schemaInitPromise) {
    return schemaInitPromise;
  }

  schemaInitPromise = (async () => {
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Invitation" (
        "id" TEXT NOT NULL,
        "slug" TEXT NOT NULL,
        "eventType" TEXT NOT NULL,
        "themeId" TEXT NOT NULL,
        "config" JSONB NOT NULL,
        "noindex" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
      )
    `);
    await db.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "Invitation_slug_key" ON "Invitation"("slug")`
    );
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Rsvp" (
        "id" TEXT NOT NULL,
        "slug" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "status" TEXT NOT NULL,
        "message" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Rsvp_pkey" PRIMARY KEY ("id")
      )
    `);
    await db.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "Rsvp_slug_createdAt_idx" ON "Rsvp"("slug", "createdAt")`
    );
    await db.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'Rsvp_slug_fkey'
        ) THEN
          ALTER TABLE "Rsvp"
          ADD CONSTRAINT "Rsvp_slug_fkey"
          FOREIGN KEY ("slug") REFERENCES "Invitation"("slug")
          ON DELETE RESTRICT ON UPDATE CASCADE;
        END IF;
      END
      $$
    `);
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "MediaAsset" (
        "id" TEXT NOT NULL,
        "slug" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "mimeType" TEXT NOT NULL,
        "data" BYTEA NOT NULL,
        "size" INTEGER NOT NULL,
        "width" INTEGER,
        "height" INTEGER,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
      )
    `);
    await db.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "MediaAsset_slug_createdAt_idx" ON "MediaAsset"("slug", "createdAt")`
    );
    await db.$executeRawUnsafe(
      `ALTER TABLE "Invitation" ENABLE ROW LEVEL SECURITY`
    );
    await db.$executeRawUnsafe(
      `ALTER TABLE "Rsvp" ENABLE ROW LEVEL SECURITY`
    );
    await db.$executeRawUnsafe(
      `ALTER TABLE "MediaAsset" ENABLE ROW LEVEL SECURITY`
    );
  })().finally(() => {
    schemaInitPromise = null;
  });

  return schemaInitPromise;
}

export async function runWithAutoSchema<T>(
  operation: () => Promise<T>,
  timeoutMs = DEFAULT_DB_TIMEOUT_MS
): Promise<T> {
  try {
    return await withDbTimeout(operation(), timeoutMs);
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error;
    }
    await withDbTimeout(ensureDatabaseSchema(), Math.max(timeoutMs, 8000));
    return withDbTimeout(operation(), timeoutMs);
  }
}
