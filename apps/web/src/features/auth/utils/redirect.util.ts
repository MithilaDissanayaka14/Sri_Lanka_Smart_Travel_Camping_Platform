export function sanitizeReturnTo(raw?: string | null): string {
  if (!raw) {
    return '/';
  }
  const trimmed = raw.trim();
  // Allow only relative internal routes starting with a single forward slash.
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/';
  }
  if (/^\/https?:/i.test(trimmed)) {
    return '/';
  }
  // Prevent redirect loops back into auth pages
  if (trimmed === '/login' || trimmed === '/register') {
    return '/';
  }
  return trimmed;
}
