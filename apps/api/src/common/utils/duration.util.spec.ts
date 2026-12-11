import { parseDurationToSeconds } from '@/common/utils/duration.util';

describe('parseDurationToSeconds', () => {
  it('parses seconds, minutes, hours, and days', () => {
    expect(parseDurationToSeconds('30s')).toBe(30);
    expect(parseDurationToSeconds('15m')).toBe(900);
    expect(parseDurationToSeconds('2h')).toBe(7200);
    expect(parseDurationToSeconds('7d')).toBe(604800);
  });

  it('throws for invalid duration strings', () => {
    expect(() => parseDurationToSeconds('0m')).toThrow();
    expect(() => parseDurationToSeconds('abc')).toThrow();
  });
});
