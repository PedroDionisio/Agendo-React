function pad(number) {
  return String(number).padStart(2, "0");
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function eachDayISO(startDate, endDate) {
  const days = [];
  const [year, month, day] = startDate.split("-").map(Number);
  const current = new Date(year, month - 1, day);

  while (toISODate(current) <= endDate) {
    days.push(toISODate(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
}

function splitISO(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return { year, month, day };
}

export function formatDateRange(startDate, endDate) {
  if (!startDate) return "";

  const start = splitISO(startDate);
  const end = splitISO(endDate);

  if (startDate === endDate) return `${start.day}/${start.month}/${start.year}`;

  if (start.year === end.year)
    return `${start.day}/${start.month} – ${end.day}/${end.month}/${end.year}`;

  return `${start.day}/${start.month}/${start.year} – ${end.day}/${end.month}/${end.year}`;
}

export function isOverdue(task, today = todayISO()) {
  return !task.isCompleted && Boolean(task.endDate) && task.endDate < today;
}

export function isOnDay(task, day) {
  return Boolean(task.startDate) && task.startDate <= day && day <= task.endDate;
}

export function addDaysISO(isoDate, days) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return toISODate(new Date(year, month - 1, day + days));
}

export function overlapsRange(task, from, to) {
  return Boolean(task.startDate) && task.startDate <= to && task.endDate >= from;
}
