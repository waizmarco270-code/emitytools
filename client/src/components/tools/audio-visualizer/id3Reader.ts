/**
 * Lightweight, zero-dependency client-side ID3v2 tag parser.
 * Extracts Track Title, Artist, Album, and embedded Cover Art from MP3 files.
 */
export interface ID3Metadata {
  title?: string;
  artist?: string;
  album?: string;
  coverBlobUrl?: string;
}

export async function parseID3Tags(file: File): Promise<ID3Metadata> {
  const meta: ID3Metadata = {};

  try {
    // Read the first 512KB where ID3 header & embedded album art usually reside
    const sliceSize = Math.min(file.size, 512 * 1024);
    const buffer = await file.slice(0, sliceSize).arrayBuffer();
    const view = new DataView(buffer);

    // Verify ID3v2 identifier
    if (view.getUint8(0) !== 0x49 || view.getUint8(1) !== 0x44 || view.getUint8(2) !== 0x33) {
      return meta; // No ID3v2 header
    }

    const majorVersion = view.getUint8(3); // 3 for ID3v2.3, 4 for ID3v2.4
    if (majorVersion < 3) return meta;

    // Synchsafe tag size
    const tagSize =
      ((view.getUint8(6) & 0x7f) << 21) |
      ((view.getUint8(7) & 0x7f) << 14) |
      ((view.getUint8(8) & 0x7f) << 7) |
      (view.getUint8(9) & 0x7f);

    const maxOffset = Math.min(buffer.byteLength, tagSize + 10);
    let offset = 10;

    const textDecoder = new TextDecoder('utf-8');
    const latinDecoder = new TextDecoder('iso-8859-1');
    const utf16Decoder = new TextDecoder('utf-16');

    while (offset + 10 < maxOffset) {
      // Frame ID (4 chars)
      const frameId = String.fromCharCode(
        view.getUint8(offset),
        view.getUint8(offset + 1),
        view.getUint8(offset + 2),
        view.getUint8(offset + 3)
      );

      // If padding reached
      if (!/^[A-Z0-9]{4}$/.test(frameId)) break;

      // Frame size (synchsafe in v2.4, regular in v2.3)
      let frameSize: number;
      if (majorVersion === 4) {
        frameSize =
          ((view.getUint8(offset + 4) & 0x7f) << 21) |
          ((view.getUint8(offset + 5) & 0x7f) << 14) |
          ((view.getUint8(offset + 6) & 0x7f) << 7) |
          (view.getUint8(offset + 7) & 0x7f);
      } else {
        frameSize = view.getUint32(offset + 4);
      }

      const frameDataOffset = offset + 10;
      if (frameDataOffset + frameSize > buffer.byteLength) break;

      if (frameSize > 1) {
        // Text Frames
        if (['TIT2', 'TPE1', 'TALB'].includes(frameId)) {
          const encoding = view.getUint8(frameDataOffset);
          const rawBytes = new Uint8Array(buffer, frameDataOffset + 1, frameSize - 1);
          let text = '';
          if (encoding === 1 || encoding === 2) {
            text = utf16Decoder.decode(rawBytes);
          } else if (encoding === 3) {
            text = textDecoder.decode(rawBytes);
          } else {
            text = latinDecoder.decode(rawBytes);
          }
          text = text.replace(/\0.*$/g, '').trim();

          if (frameId === 'TIT2' && text) meta.title = text;
          if (frameId === 'TPE1' && text) meta.artist = text;
          if (frameId === 'TALB' && text) meta.album = text;
        }

        // APIC (Attached Picture / Cover Art)
        if (frameId === 'APIC') {
          try {
            let p = frameDataOffset + 1; // skip encoding byte
            // Find MIME type null terminator
            let mime = '';
            while (p < frameDataOffset + frameSize && view.getUint8(p) !== 0) {
              mime += String.fromCharCode(view.getUint8(p));
              p++;
            }
            p++; // skip null
            p++; // skip picture type (0x03 is front cover)

            // Skip description
            while (p < frameDataOffset + frameSize && view.getUint8(p) !== 0) {
              p++;
            }
            p++; // skip description null

            // If UTF-16, skip second null byte
            if (p < frameDataOffset + frameSize && view.getUint8(p) === 0) p++;

            const imageBytes = new Uint8Array(buffer, p, frameDataOffset + frameSize - p);
            if (imageBytes.length > 500) {
              const mimeType = mime || 'image/jpeg';
              const blob = new Blob([imageBytes], { type: mimeType });
              meta.coverBlobUrl = URL.createObjectURL(blob);
            }
          } catch (e) {
            console.warn('Could not parse APIC cover art frame', e);
          }
        }
      }

      offset += 10 + frameSize;
    }
  } catch (err) {
    console.warn('ID3 parse error:', err);
  }

  return meta;
}

