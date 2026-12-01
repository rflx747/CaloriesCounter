export function formatDateToApi(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayApiDate(): string {
  return formatDateToApi(new Date());
}

export function shiftApiDate(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return formatDateToApi(date);
}

export function formatDisplayDate(dateStr: string): string {
  const today = getTodayApiDate();
  const yesterday = shiftApiDate(today, -1);

  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const shortDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  if (dateStr === today) return `Today, ${shortDate}`;
  if (dateStr === yesterday) return `Yesterday, ${shortDate}`;

  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  return `${weekday}, ${shortDate}`;
}

export function buildConsumedAt(date: string): string {
  if (date !== getTodayApiDate()) {
    return `${date}T00:00:00Z`;
  }

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s =
    h === '00' && m === '00' && now.getSeconds() === 0
      ? '01'
      : pad(now.getSeconds());

  return `${date}T${h}:${m}:${s}Z`;
}