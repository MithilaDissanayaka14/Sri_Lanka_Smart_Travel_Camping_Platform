const UNIT_IN_SECONDS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
};

/**
 * Parses compact duration strings (e.g. "15m", "7d", "3600s") into seconds.
 */
export function parseDurationToSeconds(duration: string): number {
  const trimmed = duration.trim();
  const match = /^(\d+)([smhd])$/i.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid duration format "${duration}". Expected e.g. 15m, 1h, 7d.`);
  }
  const amount = Number(match[1]);
  const unitKey = match[2]!.toLowerCase();
  const multiplier = UNIT_IN_SECONDS[unitKey];
  if (!multiplier || amount <= 0) {
    throw new Error(`Unsupported duration value "${duration}".`);
  }
  return amount * multiplier;
}
