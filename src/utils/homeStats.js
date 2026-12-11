import { addDaysISO, isOnDay, isOverdue, toISODate } from "./dates";

export const CHART_DAYS = 14;

export function getStats(tasks, today) {
  const pending = tasks.filter((task) => !task.isCompleted);

  return {
    pending: pending.length,
    overdue: pending.filter((task) => isOverdue(task, today)).length,
    today: pending.filter((task) => isOnDay(task, today)).length,
    priority: pending.filter((task) => task.isPriority).length,
  };
}

export function getTodayTasks(tasks, today) {
  return tasks
    .filter((task) => isOnDay(task, today))
    .sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted));
}

export function getUpcomingTasks(tasks, today, days) {
  const last = addDaysISO(today, days - 1);

  return tasks
    .filter(
      (task) =>
        !task.isCompleted &&
        task.startDate > today &&
        task.startDate <= last,
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function getCreatedVsCompleted(tasks, today) {
  const days = Array.from({ length: CHART_DAYS }, (_, index) =>
    addDaysISO(today, index - CHART_DAYS + 1),
  );
  const toDay = (timestamp) => timestamp && toISODate(new Date(timestamp));

  return days.map((day) => ({
    label: `${day.slice(8)}/${day.slice(5, 7)}`,
    criadas: tasks.filter((task) => toDay(task.createdAt) === day).length,
    concluidas: tasks.filter((task) => toDay(task.completedAt) === day).length,
  }));
}

export function getTasksByArea(tasks) {
  const areas = new Map();

  for (const task of tasks)
    for (const tag of task.tags.filter((tag) => !tag.isArchived)) {
      const area = areas.get(tag.id) ?? { name: tag.name, color: tag.color, value: 0 };
      area.value++;
      areas.set(tag.id, area);
    }

  return [...areas.values()].sort((a, b) => b.value - a.value);
}
