// @polsia:user-owned — small shared date helper (client + server safe, no server-only imports).

/** Business days promised for the first delivery date shown on the receipt. */
export const FIRST_DELIVERY_BUSINESS_DAYS = 3;

/**
 * Add `businessDays` to `date`, skipping Saturdays and Sundays (UTC calendar days,
 * matching how the API route serialises ISO timestamps).
 */
export function addBusinessDays(date: Date, businessDays: number) {
  const result = new Date(date);
  let remaining = businessDays;

  while (remaining > 0) {
    result.setUTCDate(result.getUTCDate() + 1);
    const day = result.getUTCDay();
    if (day !== 0 && day !== 6) {
      remaining -= 1;
    }
  }

  return result;
}
