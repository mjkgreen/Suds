import { isAdSlot, withAdSlots } from './feedAds';

const posts = (n: number) => Array.from({ length: n }, (_, i) => ({ type: 'drink', id: i }));
const layout = (rows: unknown[]) => rows.map((r) => (isAdSlot(r) ? 'AD' : (r as { id: number }).id));

describe('withAdSlots', () => {
  it('puts the first ad after 4 posts and then one every 8', () => {
    expect(layout(withAdSlots(posts(21)))).toEqual([
      0, 1, 2, 3, 'AD', 4, 5, 6, 7, 8, 9, 10, 11, 'AD', 12, 13, 14, 15, 16, 17, 18, 19, 'AD', 20,
    ]);
  });

  it('shows no ads in a short feed and never ends on one', () => {
    expect(layout(withAdSlots(posts(3)))).toEqual([0, 1, 2]);
    expect(layout(withAdSlots(posts(4)))).toEqual([0, 1, 2, 3]);
    expect(layout(withAdSlots(posts(5)))).toEqual([0, 1, 2, 3, 'AD', 4]);
  });

  it('keeps existing ad keys when more posts load', () => {
    const keys = (n: number) => withAdSlots(posts(n)).filter(isAdSlot).map((a) => a.key);
    expect(keys(13)).toEqual(['ad-4', 'ad-12']);
    expect(keys(30)).toEqual(['ad-4', 'ad-12', 'ad-20', 'ad-28']);
  });
});
