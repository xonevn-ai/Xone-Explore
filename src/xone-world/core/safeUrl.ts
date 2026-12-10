export const XONE_ORIGIN = 'https://xone.vn';

/**
 * Sanitizes an internal XONE route path before assembling an external link.
 * Blocks protocol-relative paths (`//`), backslashes, and control characters so
 * destination links always resolve strictly to `https://xone.vn`.
 */
export function sanitizeXoneInternalPath(raw: string | null | undefined): string {
  if (!raw) return '/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  if (/[\\\u0000-\u001f\u007f]/.test(trimmed)) return '/';
  try {
    const parsed = new URL(trimmed, XONE_ORIGIN);
    if (parsed.origin !== XONE_ORIGIN || parsed.pathname.startsWith('//')) {
      return '/';
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/';
  }
}

export function buildXoneUrl(rawPath: string | null | undefined): string {
  return `${XONE_ORIGIN}${sanitizeXoneInternalPath(rawPath)}`;
}
