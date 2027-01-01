/**
 * Completely free, open-source synced lyrics provider (LRCLIB).
 * Requires zero API keys and zero authentication.
 */
export interface LyricsResult {
  trackName: string;
  artistName: string;
  albumName?: string;
  syncedLyrics?: string;
  plainLyrics?: string;
}

export async function fetchOnlineLyrics(
  trackName: string,
  artistName: string = ''
): Promise<LyricsResult | null> {
  if (!trackName || !trackName.trim()) return null;

  const cleanTitle = trackName.trim();
  const cleanArtist = artistName.trim();

  try {
    // 1. Try exact match first if artist is provided
    if (cleanArtist) {
      const getUrl = `https://lrclib.net/api/get?track_name=${encodeURIComponent(
        cleanTitle
      )}&artist_name=${encodeURIComponent(cleanArtist)}`;
      const res = await fetch(getUrl);
      if (res.ok) {
        const data = await res.json();
        if (data && (data.syncedLyrics || data.plainLyrics)) {
          return {
            trackName: data.trackName,
            artistName: data.artistName,
            albumName: data.albumName,
            syncedLyrics: data.syncedLyrics,
            plainLyrics: data.plainLyrics,
          };
        }
      }
    }

    // 2. Search fallback
    const query = cleanArtist ? `${cleanTitle} ${cleanArtist}` : cleanTitle;
    const searchUrl = `https://lrclib.net/api/search?q=${encodeURIComponent(query)}`;
    const searchRes = await fetch(searchUrl);
    if (searchRes.ok) {
      const results: any[] = await searchRes.json();
      if (Array.isArray(results) && results.length > 0) {
        // Find best match with synced lyrics
        const bestWithSync = results.find((r) => r.syncedLyrics);
        const item = bestWithSync || results[0];
        if (item && (item.syncedLyrics || item.plainLyrics)) {
          return {
            trackName: item.trackName,
            artistName: item.artistName,
            albumName: item.albumName,
            syncedLyrics: item.syncedLyrics,
            plainLyrics: item.plainLyrics,
          };
        }
      }
    }
  } catch (err) {
    console.warn('LRCLIB fetch error:', err);
  }

  return null;
}

