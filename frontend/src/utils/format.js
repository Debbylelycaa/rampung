const longDateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatLongDate(date = new Date()) {
  return longDateFormatter.format(date);
}

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DAY_IN_MS = 24 * 60 * 60 * 1000;

// Mengubah tanggal YYYY-MM-DD menjadi objek Date waktu lokal agar tidak bergeser karena zona waktu.
export function parseDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatShortDate(isoDate) {
  return shortDateFormatter.format(parseDate(isoDate));
}

export function daysUntil(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((parseDate(isoDate) - today) / DAY_IN_MS);
}

export function describeDeadline(isoDate) {
  const days = daysUntil(isoDate);
  if (days < 0) {
    return `Lewat ${-days} hari`;
  }
  if (days === 0) {
    return 'Hari ini';
  }
  if (days === 1) {
    return 'Besok';
  }
  return `${days} hari lagi`;
}

const dayMonthFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });

export function formatDayMonth(isoDate) {
  return dayMonthFormatter.format(parseDate(isoDate));
}

export function shortTitle(title) {
  return title.split(' – ')[0];
}
