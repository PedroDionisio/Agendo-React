import { eachDayISO, isOnDay } from "./dates";

export function getDayStatus(tasks) {
  const status = {};

  for (const task of tasks) {
    if (!task.startDate) continue;

    for (const day of eachDayISO(task.startDate, task.endDate)) {
      const current = status[day] ?? { pending: 0, completed: 0, priority: 0 };
      if (task.isCompleted) current.completed++;
      else current.pending++;
      if (task.isPriority && !task.isCompleted) current.priority++;
      status[day] = current;
    }
  }

  return status;
}

export function tasksOnDay(tasks, day) {
  return tasks.filter((task) => isOnDay(task, day));
}
