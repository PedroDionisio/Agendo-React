import { Link } from "react-router-dom";
import { Check, Star } from "lucide-react";
import { useUpdateTask } from "../hooks/useUpdateTask";
import { formatDateRange } from "../utils/dates";
import { taskPath } from "../utils/taskUrl";

const MAX_ITEMS = 5;

function TaskMiniList({ title, tasks, emptyMessage, moreLink, showDates }) {
  const visible = tasks.slice(0, MAX_ITEMS);

  return (
    <section className="flex flex-col rounded-xl border border-line bg-surface">
      <div className="flex items-baseline justify-between border-b border-line px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
        <Link
          to={moreLink}
          className="text-sm font-medium text-accent hover:underline"
        >
          Ver todas
        </Link>
      </div>

      {visible.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted">
          {emptyMessage}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {visible.map((task) => (
            <MiniItem key={task.id} task={task} showDates={showDates} />
          ))}
        </ul>
      )}

      {tasks.length > MAX_ITEMS && (
        <p className="border-t border-line px-4 py-2 text-xs text-muted">
          E mais {tasks.length - MAX_ITEMS}.
        </p>
      )}
    </section>
  );
}

function MiniItem({ task, showDates }) {
  const { updateTask, isUpdating } = useUpdateTask();

  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <button
        onClick={() =>
          updateTask({
            taskId: task.id,
            changes: { isCompleted: !task.isCompleted },
          })
        }
        disabled={isUpdating}
        aria-label={
          task.isCompleted ? "Marcar como pendente" : "Marcar como concluída"
        }
        aria-pressed={task.isCompleted}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors disabled:cursor-wait ${
          task.isCompleted
            ? "border-accent bg-accent text-on-accent"
            : "border-control hover:border-accent"
        }`}
      >
        {task.isCompleted && <Check size={12} strokeWidth={3} />}
      </button>

      <Link
        to={taskPath(task)}
        className={`min-w-0 flex-1 truncate text-sm font-medium hover:underline ${
          task.isCompleted
            ? "text-muted line-through decoration-accent decoration-2"
            : ""
        }`}
      >
        {task.title}
      </Link>

      {task.isPriority && (
        <Star
          size={14}
          role="img"
          aria-label="Prioritária"
          className="shrink-0 fill-star text-star-line"
        />
      )}
      {showDates && (
        <span className="shrink-0 text-xs text-muted">
          {formatDateRange(task.startDate, task.endDate)}
        </span>
      )}
    </li>
  );
}

export default TaskMiniList;
