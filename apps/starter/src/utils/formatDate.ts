/** Formats a day such as `2026-12-28`, without moving it to another time zone. */
export function formatDate(value: string, options: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC', ...options })
    .format(new Date(`${value}T00:00:00Z`))
}
