import { eachDayISO } from "./dates";

export function getDayStatus(tasks) {
  const status = {};

  for (const task of tasks) {
    if (!task.startDate) continue;

    for (const day of eachDayISO(task.startDate, task.endDate)) {
      const current = status[day] ?? { pending: 0, completed: 0 };
      if (task.isCompleted) current.completed++;
      else current.pending++;
      status[day] = current;
    }
  }

  return status;
}

export function tasksOnDay(tasks, day) {
  return tasks.filter(
    (task) => task.startDate && task.startDate <= day && day <= task.endDate,
  );
}
