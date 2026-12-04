/** Where ads go in the feed. Pure, so it's easy to test. */

export type AdSlot = { type: 'ad'; key: string };

/** First ad after this many posts... */
export const FIRST_AD_AFTER = 4;
/** ...then one every this many posts. */
export const AD_EVERY = 8;

/**
 * Returns the entries with an ad slot after the FIRST_AD_AFTER-th entry and
 * then after every AD_EVERY more. Slots are keyed by position, so loading
 * more pages adds slots without moving the existing ones. Never ends on an ad.
 */
export function withAdSlots<T>(entries: T[], first = FIRST_AD_AFTER, every = AD_EVERY): (T | AdSlot)[] {
  const out: (T | AdSlot)[] = [];
  entries.forEach((entry, i) => {
    out.push(entry);
    const count = i + 1;
    if (count < entries.length && count >= first && (count - first) % every === 0) {
      out.push({ type: 'ad', key: `ad-${count}` });
    }
  });
  return out;
}

export function isAdSlot(row: unknown): row is AdSlot {
  return typeof row === 'object' && row !== null && (row as AdSlot).type === 'ad';
}
