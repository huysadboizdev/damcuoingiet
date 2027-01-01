import { describe, expect, it } from 'vitest';
import { computeCountdown } from '../src/core/countdown';

describe('computeCountdown', () => {
  it('computes days and clock remainder for an upcoming wedding timestamp', () => {
    const target = '2027-01-17T10:30:00+07:00';
    const now = new Date('2027-01-01T17:30:00+07:00').getTime();

    const snap = computeCountdown(target, now);
    expect(snap.status).toBe('upcoming');
    expect(snap.days).toBe(15);
    expect(snap.hours).toBe(17);
    expect(snap.minutes).toBe(0);
    expect(snap.seconds).toBe(0);
  });

  it('keeps whole calendar day difference positive and computes hours cleanly within same day', () => {
    const target = '2027-01-17T10:30:00+07:00';
    const sameDayMorning = new Date('2027-01-17T08:00:00+07:00').getTime();

    const snap = computeCountdown(target, sameDayMorning);
    expect(snap.status).toBe('today');
    expect(snap.days).toBe(0);
    expect(snap.hours).toBe(2);
    expect(snap.minutes).toBe(30);
    expect(snap.seconds).toBe(0);
  });

  it('clamps passed dates cleanly to zero with status passed', () => {
    const target = '2027-01-17T10:30:00+07:00';
    const after = new Date('2027-01-18T12:00:00+07:00').getTime();

    const snap = computeCountdown(target, after);
    expect(snap.status).toBe('passed');
    expect(snap.days).toBe(0);
    expect(snap.hours).toBe(0);
    expect(snap.minutes).toBe(0);
    expect(snap.seconds).toBe(0);
  });
});
