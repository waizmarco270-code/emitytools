// WaizCipher Cryptographic & Steganography Engine
// Designed by WaizMarco for EmityGate / EmityTools

const ZERO_WIDTH_0 = '\u200B'; // Zero-Width Space -> Binary 0
const ZERO_WIDTH_1 = '\u200C'; // Zero-Width Non-Joiner -> Binary 1
const ZERO_WIDTH_DELIM = '\u200D'; // Zero-Width Joiner -> Delimiter
const ZERO_WIDTH_HEADER = '\uFEFF'; // Zero-Width No-Break Space -> Header flag

// Proprietary 64-Glyph WaizAlphabet
export const WAIZ_GLYPHS = [
  '⟡', '⧫', '⟐', '⬡', '◈', '⬢', '⬟', '⌬',
  '⎔', '⌖', '⌘', '⌥', '⎈', '✦', '✧', '★',
  '▲', '▼', '◄', '►', '◆', '◇', '○', '●',
  '◎', '⦿', '⊚', '⊛', '⊕', '⊗', '⊘', '⊙',
  '⊞', '⊟', '⊠', '⊡', '⊿', '⋰', '⋱', '⋮',
  '⋯', '⋈', '⋉', '⋊', '⋋', '⋌', '⋍', '⋎',
  '⋐', '⋑', '⋒', '⋓', '⋔', '⋕', '⋖', '⋗',
  '⋘', '⋙', '⋚', '⋛', '⊜', '⊝', '⊓', '⊔'
];

const MASTER_SALT = new TextEncoder().encode('EMITY_GATE_WAIZ_MARCO_CIPHER_SALT_v1');

// Derive AES-256 Key from Master Key + optional User Passkey
async function deriveKey(passkey: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const rawSecret = `WAIZ_CIPHER_MASTER::${passkey || 'DEFAULT_EMITY_KEY_2026'}`;
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(rawSecret),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: MASTER_SALT,
      iterations: 50000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// AES-256-GCM Encrypt text to Uint8Array
export async function encryptRaw(plaintext: string, passkey: string = ''): Promise<string> {
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passkey);

  const encryptedBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext)
  );

  const combined = new Uint8Array(iv.length + encryptedBuf.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encryptedBuf), iv.length);

  // Return base64url string
  return btoa(String.fromCharCode(...combined))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// AES-256-GCM Decrypt
export async function decryptRaw(ciphertext: string, passkey: string = ''): Promise<string> {
  let base64 = ciphertext.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }

  const binaryStr = atob(base64);
  const combined = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    combined[i] = binaryStr.charCodeAt(i);
  }

  const iv = combined.slice(0, 12);
  const encryptedData = combined.slice(12);
  const key = await deriveKey(passkey);

  const decryptedBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encryptedData
  );

  return new TextDecoder().decode(decryptedBuf);
}

// -------------------------------------------------------------
// 1. WAIZGLYPH RUNE CIPHER
// -------------------------------------------------------------
export async function encodeWaizGlyph(text: string, passkey: string = ''): Promise<string> {
  const cipherBase64 = await encryptRaw(text, passkey);
  let glyphStr = '';

  for (let i = 0; i < cipherBase64.length; i++) {
    const code = cipherBase64.charCodeAt(i) % WAIZ_GLYPHS.length;
    glyphStr += WAIZ_GLYPHS[code];
  }

  // Prepend unique WaizCipher container envelope
  return `[WZ::${cipherBase64}::${glyphStr}]`;
}

export async function decodeWaizGlyph(code: string, passkey: string = ''): Promise<string> {
  const trimmed = code.trim();
  const match = trimmed.match(/\[WZ::([^:]+)::[^\]]+\]/);
  if (!match) {
    throw new Error('Not a valid WaizCipher envelope or corrupted format.');
  }
  const cipherBase64 = match[1];
  return decryptRaw(cipherBase64, passkey);
}

// -------------------------------------------------------------
// 2. GHOST TEXT STEGANOGRAPHY (Zero-Width Characters)
// -------------------------------------------------------------
export async function encodeGhostText(
  coverText: string,
  secretText: string,
  passkey: string = ''
): Promise<string> {
  const cipherBase64 = await encryptRaw(secretText, passkey);

  // Convert cipherBase64 to invisible binary string
  let invisiblePayload = ZERO_WIDTH_HEADER;
  for (let i = 0; i < cipherBase64.length; i++) {
    const charCode = cipherBase64.charCodeAt(i);
    const bin = charCode.toString(2).padStart(8, '0');
    for (let b = 0; b < bin.length; b++) {
      invisiblePayload += bin[b] === '1' ? ZERO_WIDTH_1 : ZERO_WIDTH_0;
    }
    invisiblePayload += ZERO_WIDTH_DELIM;
  }
  invisiblePayload += ZERO_WIDTH_HEADER;

  // Insert invisible payload seamlessly after the first word of cover text
  const cleanCover = coverText.trim() || 'Please check this update when you get a chance.';
  const firstSpaceIdx = cleanCover.indexOf(' ');

  if (firstSpaceIdx === -1) {
    return cleanCover + invisiblePayload;
  }

  return cleanCover.slice(0, firstSpaceIdx) + invisiblePayload + cleanCover.slice(firstSpaceIdx);
}

export function hasGhostText(text: string): boolean {
  return text.includes(ZERO_WIDTH_HEADER) || text.includes(ZERO_WIDTH_0) || text.includes(ZERO_WIDTH_1);
}

export async function decodeGhostText(stegoText: string, passkey: string = ''): Promise<{
  revealedText: string;
  cleanedCoverText: string;
}> {
  // Extract invisible zero-width payload
  const headerStart = stegoText.indexOf(ZERO_WIDTH_HEADER);
  if (headerStart === -1) {
    throw new Error('No invisible WaizCipher Ghost Text detected in this message.');
  }

  const payloadStart = headerStart + ZERO_WIDTH_HEADER.length;
  const headerEnd = stegoText.indexOf(ZERO_WIDTH_HEADER, payloadStart);

  if (headerEnd === -1) {
    throw new Error('Malformed Ghost Text header.');
  }

  const invisibleStream = stegoText.substring(payloadStart, headerEnd);
  const bytesTokens = invisibleStream.split(ZERO_WIDTH_DELIM).filter(Boolean);

  let cipherBase64 = '';
  for (const token of bytesTokens) {
    let bin = '';
    for (let c = 0; c < token.length; c++) {
      if (token[c] === ZERO_WIDTH_1) bin += '1';
      else if (token[c] === ZERO_WIDTH_0) bin += '0';
    }
    if (bin.length === 8) {
      cipherBase64 += String.fromCharCode(parseInt(bin, 2));
    }
  }

  const revealed = await decryptRaw(cipherBase64, passkey);

  // Clean visible cover text by stripping zero-width characters
  const cleanedCover = stegoText.replace(/[\u200B\u200C\u200D\uFEFF]/g, '').trim();

  return {
    revealedText: revealed,
    cleanedCoverText: cleanedCover,
  };
}

// -------------------------------------------------------------
// 3. CYBER SOUND SYNTHESIZER (Morse-style Audio for Glyphs)
// -------------------------------------------------------------
export function playCipherAudioSequence(text: string): { stop: () => void } {
  let isStopped = false;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return { stop: () => {} };

    const ctx = new AudioCtx();
    const cleanChars = text.slice(0, 32); // Max 32 blips to avoid infinite drone
    let currentTime = ctx.currentTime + 0.05;

    for (let i = 0; i < cleanChars.length; i++) {
      if (isStopped) break;
      const charCode = cleanChars.charCodeAt(i);
      const freq = 400 + (charCode % 24) * 35; // Frequencies between 400Hz and 1240Hz

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, currentTime);

      gain.gain.setValueAtTime(0.06, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(currentTime);
      osc.stop(currentTime + 0.08);

      currentTime += 0.11; // 110ms spacing
    }

    return {
      stop: () => {
        isStopped = true;
        try {
          ctx.close();
        } catch {
          // Ignore
        }
      },
    };
  } catch {
    return { stop: () => {} };
  }
}

