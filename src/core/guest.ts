export const DEFAULT_GUEST_NAME = 'Quý Khách';
const MAX_GUEST_NAME_LENGTH = 60;

/**
 * Parses and safely normalizes the `?guest=` URL query parameter.
 * Strips control characters, collapses whitespace, and caps length for clean typography.
 */
export function parseGuestName(search: string, fallback = DEFAULT_GUEST_NAME): string {
  const params = new URLSearchParams(search);
  const raw = params.get('guest');
  if (!raw) {
    return fallback;
  }

  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return fallback;
  }

  if (cleaned.length <= MAX_GUEST_NAME_LENGTH) {
    return cleaned;
  }

  return `${cleaned.slice(0, MAX_GUEST_NAME_LENGTH - 1).trimEnd()}…`;
}

/**
 * Generates a personalized invitation URL preserving subpath (e.g. GitHub Pages)
 * and any unrelated query parameters.
 */
export function buildGuestInviteUrl(currentHref: string, guestName: string): string {
  const url = new URL(currentHref);
  const normalized = guestName
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) {
    url.searchParams.delete('guest');
    return url.toString();
  }

  const params = new URLSearchParams();
  params.set('guest', normalized);
  for (const [key, value] of url.searchParams.entries()) {
    if (key !== 'guest') {
      params.append(key, value);
    }
  }
  url.search = params.toString();
  return url.toString();
}
