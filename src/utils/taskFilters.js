import { addDaysISO, isOnDay, isOverdue, overlapsRange } from "./dates";

export const NEXT_DAYS = 7;

export function matchesDeadline(task, deadline, today) {
  if (deadline === "hoje") return isOnDay(task, today);
  if (deadline === "proximos")
    return overlapsRange(task, today, addDaysISO(today, NEXT_DAYS - 1));
  if (deadline === "atrasadas") return isOverdue(task);
  if (deadline === "sem-prazo") return !task.startDate;
  return true;
}
