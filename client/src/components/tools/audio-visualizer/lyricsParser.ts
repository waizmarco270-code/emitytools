import { LyricLine } from './types';

/**
 * Parses an LRC formatted text string or raw line-separated text into timed LyricLines.
 */
export function parseLrcLyrics(rawText: string, totalDuration: number = 180): LyricLine[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.split('\n');
  const parsed: LyricLine[] = [];

  const timeRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const matches = [...trimmed.matchAll(timeRegex)];
    if (matches.length > 0) {
      // Line contains timestamps
      const text = trimmed.replace(timeRegex, '').trim();
      if (!text) continue;

      for (const m of matches) {
        const mins = parseInt(m[1], 10);
        const secs = parseInt(m[2], 10);
        const ms = m[3] ? parseInt(m[3].padEnd(3, '0').slice(0, 3), 10) : 0;
        const timeInSeconds = mins * 60 + secs + ms / 1000;
        parsed.push({ time: timeInSeconds, text });
      }
    }
  }

  // If valid LRC lines were found, sort by timestamp
  if (parsed.length > 0) {
    return parsed.sort((a, b) => a.time - b.time);
  }

  // Fallback: If raw plain text was provided without timestamps, evenly distribute lines across duration
  const plainLines = lines.map((l) => l.trim()).filter((l) => l.length > 0);
  if (plainLines.length === 0) return [];

  const interval = totalDuration / Math.max(1, plainLines.length);
  return plainLines.map((text, idx) => ({
    time: idx * interval,
    text,
  }));
}

