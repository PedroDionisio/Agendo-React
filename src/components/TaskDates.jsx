import { CalendarDays } from "lucide-react";
import { formatDateRange, isOverdue } from "../utils/dates";

function TaskDates({ task }) {
  if (!task.startDate) return <span className="text-muted">Sem prazo</span>;

  const overdue = isOverdue(task);

  return (
    <span
      className={`inline-flex items-center gap-1 ${overdue ? "text-red-600" : "text-muted"}`}
    >
      <CalendarDays size={14} aria-hidden="true" />
      Prazo: {formatDateRange(task.startDate, task.endDate)}
      {overdue && <span className="font-medium">· Atrasada</span>}
    </span>
  );
}

export default TaskDates;
