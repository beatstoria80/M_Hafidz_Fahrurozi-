// In-memory untuk dev. Produksi serverless: ganti dengan Upstash Redis.
const hits = new Map<string, { count: number; resetAt: number }>();

export async function rateLimit(
  key: string,
  max: number,
  windowSeconds: number
): Promise<boolean> {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}
