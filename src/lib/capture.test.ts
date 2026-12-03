import { backfillFromPhoto, parseExifDate, photoMetaFromExif, shouldOpenCamera } from './capture';

describe('shouldOpenCamera', () => {
  const base = { isWeb: false, hasMedia: false, inNightOut: false, myDrinksThisNight: 0 };

  it('opens outside a night out', () => {
    expect(shouldOpenCamera(base)).toBe(true);
  });
  it('opens for the first drink of a night out', () => {
    expect(shouldOpenCamera({ ...base, inNightOut: true })).toBe(true);
  });
  it('goes straight to the form for later rounds', () => {
    expect(shouldOpenCamera({ ...base, inNightOut: true, myDrinksThisNight: 2 })).toBe(false);
  });
  it('never on web, or when media is already attached', () => {
    expect(shouldOpenCamera({ ...base, isWeb: true })).toBe(false);
    expect(shouldOpenCamera({ ...base, hasMedia: true })).toBe(false);
  });
});

describe('parseExifDate', () => {
  it('reads local time without an offset', () => {
    expect(parseExifDate('2026:11:28 23:14:05')).toEqual(new Date(2026, 10, 28, 23, 14, 5));
  });
  it('uses the offset when present', () => {
    expect(parseExifDate('2026:11:28 23:14:05', '+01:00')?.toISOString()).toBe('2026-11-28T22:14:05.000Z');
  });
  it('rejects junk', () => {
    expect(parseExifDate('yesterday')).toBeNull();
    expect(parseExifDate(undefined)).toBeNull();
  });
});

describe('photoMetaFromExif', () => {
  it('reads iOS nested EXIF', () => {
    const meta = photoMetaFromExif({
      '{Exif}': { DateTimeOriginal: '2026:11:28 23:14:05', OffsetTimeOriginal: '-05:00' },
      '{GPS}': { Latitude: 40.7, LatitudeRef: 'N', Longitude: 73.99, LongitudeRef: 'W' },
    });
    expect(meta.takenAt?.toISOString()).toBe('2026-11-29T04:14:05.000Z');
    expect(meta).toMatchObject({ lat: 40.7, lng: -73.99 });
  });
  it('reads Android flat EXIF', () => {
    const meta = photoMetaFromExif({
      DateTimeOriginal: '2026:11:28 23:14:05',
      GPSLatitude: 33.86,
      GPSLatitudeRef: 'S',
      GPSLongitude: 151.2,
      GPSLongitudeRef: 'E',
    });
    expect(meta).toMatchObject({ lat: -33.86, lng: 151.2 });
  });
  it('treats missing or 0,0 GPS as no location', () => {
    expect(photoMetaFromExif({ GPSLatitude: 0, GPSLongitude: 0 })).toEqual({ takenAt: null, lat: null, lng: null });
    expect(photoMetaFromExif(null)).toEqual({ takenAt: null, lat: null, lng: null });
  });
});

describe('backfillFromPhoto', () => {
  const now = new Date(2026, 10, 29, 11, 0, 0);
  const meta = (takenAt: Date | null) => ({ takenAt, lat: 1, lng: 2 });

  it('uses last night\'s photo', () => {
    const lastNight = new Date(2026, 10, 28, 23, 0, 0);
    expect(backfillFromPhoto(meta(lastNight), now)?.takenAt).toEqual(lastNight);
  });
  it('ignores a photo taken just now', () => {
    expect(backfillFromPhoto(meta(new Date(2026, 10, 29, 10, 45)), now)).toBeNull();
  });
  it('ignores old photos and undated ones', () => {
    expect(backfillFromPhoto(meta(new Date(2026, 9, 1)), now)).toBeNull();
    expect(backfillFromPhoto(meta(null), now)).toBeNull();
  });
});
