export type CountdownStatus = 'upcoming' | 'today' | 'passed';

export interface CountdownSnapshot {
  status: CountdownStatus;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/**
 * Computes timezone-safe countdown breakdown toward an ISO-8601 wedding timestamp.
 */
export function computeCountdown(
  targetIsoDate: string,
  nowMs: number = Date.now()
): CountdownSnapshot {
  const targetMs = Date.parse(targetIsoDate);
  if (Number.isNaN(targetMs)) {
    return { status: 'passed', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { status: 'passed', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diffMs / MS_PER_DAY);
  const hours = Math.floor((diffMs % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((diffMs % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((diffMs % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    status: days === 0 ? 'today' : 'upcoming',
    days,
    hours,
    minutes,
    seconds,
  };
}
