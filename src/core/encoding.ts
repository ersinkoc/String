const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function encodeBase64(str: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'utf8').toString('base64');
  }

  // Browsers and other runtimes without Buffer: encode UTF-8 bytes explicitly.
  const bytes = new TextEncoder().encode(str);
  if (typeof btoa !== 'undefined') {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
    return btoa(binary);
  }

  return base64EncodeBytes(bytes);
}

export function decodeBase64(str: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'base64').toString('utf8');
  }

  // Browsers and other runtimes without Buffer: decode to bytes, then UTF-8 decode.
  // (The previous percent-encoding round trip turned a decoded "%41" into "A" and threw on a lone "%".)
  let bytes: Uint8Array | undefined;
  if (typeof atob !== 'undefined') {
    try {
      bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
    } catch {
      // atob() rejects input that Buffer would accept (whitespace, missing padding, URL-safe chars)
    }
  }

  return new TextDecoder().decode(bytes ?? base64DecodeBytes(str));
}

export function encodeHex(str: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function decodeHex(str: string): string {
  if (str.length % 2 !== 0) {
    throw new Error('Invalid hex string: length must be even');
  }

  // Validate that all characters are valid hex digits
  if (!/^[0-9a-fA-F]*$/.test(str)) {
    throw new Error('Invalid hex string: contains non-hexadecimal characters');
  }

  const bytes = new Uint8Array(str.length / 2);
  for (let i = 0; i < str.length; i += 2) {
    bytes[i / 2] = parseInt(str.slice(i, i + 2), 16);
  }

  // For single bytes, use String.fromCharCode for raw byte values
  if (bytes.length === 1) {
    return String.fromCharCode(bytes[0]!);
  }

  // For multi-byte sequences, try UTF-8 decoding first
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    return decoder.decode(bytes);
  } catch {
    // Fall back to latin-1 for raw bytes
    return Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  }
}

export function encodeHtml(str: string): string {
  const htmlEntities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };

  return str.replace(/[&<>"'/]/g, (char) => htmlEntities[char] || char);
}

export function decodeHtml(str: string): string {
  const htmlEntities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#x27;': "'",
    '&#x2F;': '/',
    '&apos;': "'",
    '&nbsp;': ' ',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
    '&mdash;': '\u2014',
    '&ndash;': '\u2013',
    '&ldquo;': '\u201C',
    '&rdquo;': '\u201D',
    '&lsquo;': '\u2018',
    '&rsquo;': '\u2019',
    '&hellip;': '\u2026',
    '&bull;': '\u2022',
  };

  return str.replace(
    /&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z]+));/g,
    (
      match: string,
      dec: string | undefined,
      hex: string | undefined,
      named: string | undefined
    ) => {
      // Handle decimal numeric entity (&#65;)
      if (dec) {
        const code = parseInt(dec, 10);
        // BUG #11 FIX: Exclude surrogate pairs (0xD800-0xDFFF)
        if (code >= 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff)) {
          return String.fromCodePoint(code);
        }
        return match;
      }
      // Handle hexadecimal numeric entity (&#x41;)
      if (hex) {
        const code = parseInt(hex, 16);
        // BUG #11 FIX: Exclude surrogate pairs (0xD800-0xDFFF)
        if (code >= 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff)) {
          return String.fromCodePoint(code);
        }
        return match;
      }
      // Handle named entity (&amp;)
      if (named) {
        return htmlEntities[`&${named};`] || match;
      }
      return match;
    }
  );
}

export function encodeUri(str: string): string {
  return encodeURIComponent(str);
}

export function decodeUri(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    // Return original string if decoding fails
    return str;
  }
}

// Pure JavaScript Base64 implementation (used when neither Buffer nor btoa/atob exist).
function base64EncodeBytes(bytes: Uint8Array): string {
  let result = '';

  for (let i = 0; i < bytes.length; i += 3) {
    const remaining = bytes.length - i;
    const a = bytes[i]!;
    const b = remaining > 1 ? bytes[i + 1]! : 0;
    const c = remaining > 2 ? bytes[i + 2]! : 0;
    const bitmap = (a << 16) | (b << 8) | c;

    result += BASE64_CHARS.charAt((bitmap >> 18) & 63);
    result += BASE64_CHARS.charAt((bitmap >> 12) & 63);
    result += remaining > 1 ? BASE64_CHARS.charAt((bitmap >> 6) & 63) : '=';
    result += remaining > 2 ? BASE64_CHARS.charAt(bitmap & 63) : '=';
  }

  return result;
}

/** Lenient like Buffer: accepts URL-safe characters and ignores anything else, including padding. */
function base64DecodeBytes(str: string): Uint8Array {
  const clean = str
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .replace(/[^A-Za-z0-9+/]/g, '');
  const bytes: number[] = [];

  for (let i = 0; i + 1 < clean.length; i += 4) {
    const group = clean.slice(i, i + 4);
    let bitmap = 0;
    for (let j = 0; j < 4; j++) {
      bitmap = (bitmap << 6) | (j < group.length ? BASE64_CHARS.indexOf(group[j]!) : 0);
    }

    bytes.push((bitmap >> 16) & 255);
    if (group.length > 2) bytes.push((bitmap >> 8) & 255);
    if (group.length > 3) bytes.push(bitmap & 255);
  }

  return new Uint8Array(bytes);
}
