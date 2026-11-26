interface Bucket {
  timestamps: number[];
}

const ipBuckets = new Map<string, Bucket>();

/**
 * Ограничение частоты запросов в памяти процесса.
 * По умолчанию: не более 5 заявок за 10 минут с одного IP-адреса.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  // Периодическая очистка старых ключей
  if (ipBuckets.size > 2000) {
    for (const [k, b] of ipBuckets.entries()) {
      if (b.timestamps.every((t) => t < cutoff)) {
        ipBuckets.delete(k);
      }
    }
  }

  const bucket = ipBuckets.get(key) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    ipBuckets.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  ipBuckets.set(key, bucket);
  return { allowed: true, retryAfterSec: 0 };
}
