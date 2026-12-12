export const ALLOWED_MEDIA_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const DEFAULT_MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB
export const DEFAULT_MAX_FILES_PER_BATCH = 5;

function matchesMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (mime === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mime === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mime === 'image/webp') {
    if (bytes.length < 12) return false;
    const riff = String.fromCharCode(bytes[0]!, bytes[1]!, bytes[2]!, bytes[3]!);
    const webp = String.fromCharCode(bytes[8]!, bytes[9]!, bytes[10]!, bytes[11]!);
    return riff === 'RIFF' && webp === 'WEBP';
  }

  return false;
}

export async function validateClientImageFile(
  file: File,
  maxBytes = DEFAULT_MAX_MEDIA_BYTES,
): Promise<string | null> {
  if (!ALLOWED_MEDIA_MIMES.includes(file.type as (typeof ALLOWED_MEDIA_MIMES)[number])) {
    return `"${file.name}": Unsupported format "${file.type || 'unknown'}". Only JPEG, PNG, and WebP images are allowed.`;
  }

  if (file.size <= 0) {
    return `"${file.name}": File is empty.`;
  }

  if (file.size > maxBytes) {
    return `"${file.name}": Exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB maximum limit.`;
  }

  if (typeof file.slice === 'function') {
    try {
      const headerBuffer = await file.slice(0, 12).arrayBuffer();
      const headerBytes = new Uint8Array(headerBuffer);
      if (headerBytes.length >= 3 && !matchesMagicBytes(headerBytes, file.type)) {
        return `"${file.name}": File content does not match declared ${file.type} header.`;
      }
    } catch {
      // Non-blocking fallback when environment lacks Blob.arrayBuffer; backend still verifies authoritatively.
    }
  }

  return null;
}

export function deriveDefaultAltText(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt.replace(/[-_]+/g, ' ').trim();
  if (cleaned.length < 4) {
    return 'Sri Lanka travel destination photograph';
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

