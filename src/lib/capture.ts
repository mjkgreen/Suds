/**
 * Rules for the camera-first log flow: when the + button opens the camera,
 * and what a photo picked from the library tells us about the drink.
 */

/**
 * The camera opens for the first drink of a night (or any drink outside a
 * night out). Once you've logged during a night out, later rounds go straight
 * to the form — the first drink is the photo moment, the rest are tallies.
 */
export function shouldOpenCamera(opts: {
  isWeb: boolean;
  /** Media already attached to the drink being logged. */
  hasMedia: boolean;
  inNightOut: boolean;
  /** How many drinks this user has logged in the current night out. */
  myDrinksThisNight: number;
}): boolean {
  if (opts.isWeb || opts.hasMedia) return false;
  return !opts.inNightOut || opts.myDrinksThisNight === 0;
}

export interface PhotoMeta {
  takenAt: Date | null;
  lat: number | null;
  lng: number | null;
}

// expo-image-picker returns EXIF nested by dictionary on iOS
// ({ '{Exif}': {...}, '{GPS}': {...} }) and flat on Android.
type Exif = Record<string, any> | null | undefined;

function pick(exif: Exif, dict: string, ...keys: string[]): any {
  if (!exif) return undefined;
  for (const key of keys) {
    const nested = exif[dict]?.[key];
    if (nested != null) return nested;
    const flat = exif[key];
    if (flat != null) return flat;
  }
  return undefined;
}

/**
 * EXIF dates are "YYYY:MM:DD HH:MM:SS" in the camera's local time, with an
 * optional separate offset ("+01:00"). Without an offset we read it as this
 * device's local time, which is right unless the photo came from another zone.
 */
export function parseExifDate(value: unknown, offset?: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const m = value.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m.map(Number);
  if (typeof offset === 'string' && /^[+-]\d{2}:\d{2}$/.test(offset)) {
    const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${offset}`;
    const date = new Date(iso);
    return isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(y, mo - 1, d, h, mi, s);
  return isNaN(date.getTime()) ? null : date;
}

function signed(value: unknown, ref: unknown, negativeRef: string): number | null {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  if (typeof n !== 'number' || !isFinite(n)) return null;
  return ref === negativeRef ? -Math.abs(n) : n;
}

export function photoMetaFromExif(exif: Exif): PhotoMeta {
  const takenAt = parseExifDate(
    pick(exif, '{Exif}', 'DateTimeOriginal', 'DateTimeDigitized'),
    pick(exif, '{Exif}', 'OffsetTimeOriginal', 'OffsetTimeDigitized'),
  );
  let lat = signed(pick(exif, '{GPS}', 'Latitude', 'GPSLatitude'), pick(exif, '{GPS}', 'LatitudeRef', 'GPSLatitudeRef'), 'S');
  let lng = signed(pick(exif, '{GPS}', 'Longitude', 'GPSLongitude'), pick(exif, '{GPS}', 'LongitudeRef', 'GPSLongitudeRef'), 'W');
  if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) {
    lat = null;
    lng = null;
  }
  return { takenAt, lat, lng };
}

/** A photo older than this is "from earlier": it sets the drink's time and place. */
const EARLIER_AFTER_MS = 60 * 60 * 1000;
/** Older than this, it's probably not a drink you're logging now. */
const BACKFILL_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * If a library photo was clearly taken earlier (an hour to a week ago), the
 * drink happened then and there: returns the time/place to log it at.
 * Otherwise null, and the drink keeps "now" and the current location.
 */
export function backfillFromPhoto(meta: PhotoMeta, now: Date): PhotoMeta | null {
  if (!meta.takenAt) return null;
  const age = now.getTime() - meta.takenAt.getTime();
  if (age < EARLIER_AFTER_MS || age > BACKFILL_WINDOW_MS) return null;
  return meta;
}
