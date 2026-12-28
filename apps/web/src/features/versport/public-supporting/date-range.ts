const thaiDayFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  timeZone: 'Asia/Bangkok',
});

const thaiMonthYearFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});

const thaiFullDateFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});

const thaiDayMonthFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Asia/Bangkok',
});

function parseDateValue(value?: string): Date | null {
  if (!value) return null;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00+07:00` : value;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatThaiEventDateRange(startsAt?: string, endsAt?: string): string | null {
  const start = parseDateValue(startsAt);
  const end = parseDateValue(endsAt);
  if (!start && !end) return null;
  if (start && !end) return thaiFullDateFormatter.format(start);
  if (!start && end) return thaiFullDateFormatter.format(end);

  const startMonthYear = thaiMonthYearFormatter.format(start!);
  const endMonthYear = thaiMonthYearFormatter.format(end!);
  const startDay = thaiDayFormatter.format(start!);
  const endDay = thaiDayFormatter.format(end!);

  if (startMonthYear === endMonthYear) {
    if (startDay === endDay) {
      return `${startDay} ${startMonthYear}`;
    }
    return `${startDay}-${endDay} ${startMonthYear}`;
  }

  const startYear = start!.getUTCFullYear();
  const endYear = end!.getUTCFullYear();
  if (startYear === endYear) {
    return `${thaiDayMonthFormatter.format(start!)} - ${thaiFullDateFormatter.format(end!)}`;
  }

  return `${thaiFullDateFormatter.format(start!)} - ${thaiFullDateFormatter.format(end!)}`;
}
