import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
/**
 * Regression (1.1.1): `truncate` segmented the whole input into grapheme
 * clusters before keeping a prefix, so truncating a long string cost time
 * proportional to its full length (≈2 s for 130 KB on Node 18/20). It now
 * stops segmenting once the prefix is complete.
 */
describe('truncate segments only the prefix it keeps', () => {
  const RealSegmenter = (
    Intl as unknown as {
      Segmenter: new (...a: unknown[]) => { segment(s: string): Iterable<{ segment: string }> };
    }
  ).Segmenter;
  let yielded = 0;

  beforeEach(() => {
    vi.resetModules();
    yielded = 0;
    class CountingSegmenter {
      private inner = new RealSegmenter(undefined, { granularity: 'grapheme' });
      *segment(s: string): Generator<{ segment: string }> {
        for (const part of this.inner.segment(s)) {
          yielded++;
          yield part;
        }
      }
    }
    (Intl as unknown as { Segmenter: unknown }).Segmenter = CountingSegmenter;
  });

  afterEach(() => {
    (Intl as unknown as { Segmenter: unknown }).Segmenter = RealSegmenter;
  });

  it('reads about as many clusters as the result holds, not the whole input', async () => {
    const { truncate } = await import('../../src/core/manipulation');
    const input = 'Hello World! '.repeat(10000);
    expect(truncate(input, 100)).toBe(input.slice(0, 97) + '...');
    expect(yielded).toBeLessThanOrEqual(100);
  });

  it('still keeps grapheme clusters whole', async () => {
    const { truncate } = await import('../../src/core/manipulation');
    expect(truncate('👨‍👩‍👧👨‍👩‍👧abc', 12)).toBe('👨‍👩‍👧...');
    expect(truncate('ééé', 5, { suffix: '..' })).toBe('é..');
  });
});
