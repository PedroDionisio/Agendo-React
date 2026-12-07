export const ARCHIVE_AFTER_DAYS = 30;
export const ARCHIVE_PAGE_SIZE = 50;

const DAY_MS = 24 * 60 * 60 * 1000;

export function archiveCutoff(now = new Date()) {
  return new Date(now.getTime() - ARCHIVE_AFTER_DAYS * DAY_MS);
}

export function isArchived(task, now = new Date()) {
  return (
    task.isCompleted &&
    (!task.completedAt || new Date(task.completedAt) < archiveCutoff(now))
  );
}

function localMidnight(year, monthIndex, day) {
  return new Date(year, monthIndex, day);
}

export function completedRange({ year, month, day }) {
  if (day) {
    const [y, m, d] = day.split("-").map(Number);
    return {
      from: localMidnight(y, m - 1, d),
      to: localMidnight(y, m - 1, d + 1),
    };
  }
  if (year && month)
    return {
      from: localMidnight(Number(year), Number(month) - 1, 1),
      to: localMidnight(Number(year), Number(month), 1),
    };
  if (year)
    return {
      from: localMidnight(Number(year), 0, 1),
      to: localMidnight(Number(year) + 1, 0, 1),
    };
  return {};
}

export function groupByMonth(tasks) {
  const groups = [];

  for (const task of tasks) {
    const label = task.completedAt
      ? new Date(task.completedAt).toLocaleDateString("pt-PT", {
          month: "long",
          year: "numeric",
        })
      : "Sem data";
    const last = groups.at(-1);
    if (last?.label === label) last.tasks.push(task);
    else groups.push({ label, tasks: [task] });
  }

  return groups;
}
