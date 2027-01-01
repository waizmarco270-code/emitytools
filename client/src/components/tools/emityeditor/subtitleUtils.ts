import { SubtitleCue } from './types';

function parseTimestampToSec(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':').map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return Number(cleaned) || 0;
}

function formatSecToSrt(sec: number): string {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  const ms = Math.round((sec - Math.floor(sec)) * 1000);
  return `${hrs.toString().padStart(2, '0')}:${mins
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms
    .toString()
    .padStart(3, '0')}`;
}

function formatSecToVtt(sec: number): string {
  return formatSecToSrt(sec).replace(',', '.');
}

/**
 * Parse .SRT or .VTT subtitle file text into SubtitleCue[]
 */
export function parseSubtitlesText(content: string): SubtitleCue[] {
  const normalized = content.replace(/\r\n/g, '\n').replace(/^WEBVTT[^\n]*\n+/i, '').trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  blocks.forEach((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) return;

    const [startRaw, endRaw] = lines[timeLineIdx].split('-->');
    if (!startRaw || !endRaw) return;

    const startSec = parseTimestampToSec(startRaw);
    const endSec = parseTimestampToSec(endRaw.split(/\s+/)[0]);
    const text = lines
      .slice(timeLineIdx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .trim();

    if (text) {
      cues.push({
        id: `cue-${Date.now()}-${idx}`,
        startSec,
        endSec: Math.max(startSec + 0.5, endSec),
        text,
      });
    }
  });

  return cues;
}

export function exportCuesToSrt(cues: SubtitleCue[]): string {
  return cues
    .map(
      (c, i) =>
        `${i + 1}\n${formatSecToSrt(c.startSec)} --> ${formatSecToSrt(c.endSec)}\n${c.text}`
    )
    .join('\n\n');
}

export function exportCuesToVtt(cues: SubtitleCue[]): string {
  const body = cues
    .map((c) => `${formatSecToVtt(c.startSec)} --> ${formatSecToVtt(c.endSec)}\n${c.text}`)
    .join('\n\n');
  return `WEBVTT\n\n${body}`;
}

