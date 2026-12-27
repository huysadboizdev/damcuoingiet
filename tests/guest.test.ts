import { describe, expect, it } from 'vitest';
import { buildGuestInviteUrl, parseGuestName } from '../src/core/guest';

describe('parseGuestName', () => {
  it('returns default fallback when guest query parameter is absent or whitespace', () => {
    expect(parseGuestName('')).toBe('Quý Khách');
    expect(parseGuestName('?guest=')).toBe('Quý Khách');
    expect(parseGuestName('?guest=+%20+')).toBe('Quý Khách');
    expect(parseGuestName('?other=1', 'Bạn Thân')).toBe('Bạn Thân');
  });

  it('decodes UTF-8 Vietnamese guest names and collapses repeated spaces', () => {
    expect(parseGuestName('?guest=Gia+%C4%91%C3%ACnh++Anh+Minh')).toBe('Gia đình Anh Minh');
    expect(parseGuestName('?guest=Ch%E1%BB%8B%20Lan%20Anh%20%26%20B%E1%BA%A1n')).toBe(
      'Chị Lan Anh & Bạn'
    );
  });

  it('strips control characters and truncates names exceeding 60 characters cleanly', () => {
    expect(parseGuestName('?guest=Anh%0ATu%E1%BA%A5n%09Th%C3%A2n')).toBe('Anh Tuấn Thân');

    const longName = 'Gia đình Cô Chú Nguyễn Văn An và Các Em ';
    const repeated = `${longName}${longName}`;
    const parsed = parseGuestName(`?guest=${encodeURIComponent(repeated)}`);
    expect(parsed.length).toBeLessThanOrEqual(60);
    expect(parsed.endsWith('…')).toBe(true);
  });
});

describe('buildGuestInviteUrl', () => {
  it('preserves subpath and unrelated query parameters when setting guest', () => {
    const result = buildGuestInviteUrl(
      'https://user.github.io/damcuoingiet/?guest=Old&preview=1',
      '  Gia đình Anh Nam  '
    );
    expect(result).toBe(
      'https://user.github.io/damcuoingiet/?guest=Gia+%C4%91%C3%ACnh+Anh+Nam&preview=1'
    );
  });

  it('removes guest query parameter when provided name is blank', () => {
    const result = buildGuestInviteUrl('https://wedding.example.com/?guest=Minh', '   ');
    expect(result).toBe('https://wedding.example.com/');
  });
});
