import dayjs from 'dayjs';
import buddhistEra from 'dayjs/plugin/buddhistEra.js';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import 'dayjs/locale/th.js';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(buddhistEra);

export const DEFAULT_TIMEZONE = 'Asia/Bangkok';

/**
 * Format an ISO-8601 UTC timestamp to Thai Buddhist Era (พ.ศ.) per DEC-BIZ-018 & NFR-14.
 * Database always stores ISO-8601 UTC; UI & Official Exports format to พ.ศ.
 */
export function formatThaiDate(
  isoDate: string | Date,
  format = 'D MMM BBBB',
  tz = DEFAULT_TIMEZONE,
): string {
  return dayjs(isoDate).tz(tz).locale('th').format(format);
}

export function formatThaiDateTime(
  isoDate: string | Date,
  format = 'D MMM BBBB HH:mm น.',
  tz = DEFAULT_TIMEZONE,
): string {
  return dayjs(isoDate).tz(tz).locale('th').format(format);
}

export function toUtcIsoString(dateInput: string | Date, tz = DEFAULT_TIMEZONE): string {
  return dayjs.tz(dateInput, tz).utc().toISOString();
}

export { dayjs };
