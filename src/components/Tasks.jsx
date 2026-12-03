import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Search, Trash2 } from "lucide-react";
import IconButton from "./IconButton";
import Loader from "./Loader";
import TaskDates from "./TaskDates";
import { inputClass, selectClass } from "../utils/styles";
import { useTasks } from "../hooks/useTasks";
import { useUpdateTask } from "../hooks/useUpdateTask";
import { useDeleteTask } from "../hooks/useDeleteTask";

const FILTERS = [
  {
    value: "all",
    label: "Todas",
    emptyMessage: "Ainda não tens tarefas. Cria a primeira acima.",
  },
  {
    value: "pending",
    label: "Pendentes",
    emptyMessage: "Não tens tarefas pendentes.",
  },
  {
    value: "completed",
    label: "Concluídas",
    emptyMessage: "Ainda não concluíste nenhuma tarefa.",
  },
];

function Tasks() {
  const { tasks, isLoading } = useTasks();
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("none");

  const numCompleted = tasks.filter((task) => task.isCompleted).length;
  const numTotal = tasks.length;
  const percentCompleted = numTotal
    ? Math.round((numCompleted / numTotal) * 100)
    : 0;

  const filteredTasks = tasks
    .filter((task) => {
      if (filter === "pending") return !task.isCompleted;
      if (filter === "completed") return task.isCompleted;
      return true;
    })
    .filter((task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase()),
    );

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "deadline")
      return (a.endDate ?? "9999-12-31").localeCompare(b.endDate ?? "9999-12-31");
    return 0;
  });

  const emptyMessage = FILTERS.find((f) => f.value === filter).emptyMessage;

  return (
    <section className="space-y-4">
      {numTotal > 0 && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">
              {numCompleted} de {numTotal} tarefas concluídas
            </span>
            <span className="text-muted">{percentCompleted}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${percentCompleted}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            placeholder="Pesquisar tarefa..."
            aria-label="Pesquisar tarefa"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex w-full rounded-md border border-line bg-surface p-0.5 sm:w-auto">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`flex-1 rounded px-3 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
                  filter === value
                    ? "bg-accent text-white"
                    : "text-muted hover:text-accent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            aria-label="Ordenar tarefas"
            onChange={(e) => setSortBy(e.target.value)}
            className={selectClass}
          >
            <option value="none">Ordem de criação</option>
            <option value="deadline">Por prazo</option>
            <option value="title">Por título</option>
          </select>
        </div>
      </div>

      {isLoading && <Loader />}

      {!isLoading && sortedTasks.length === 0 && (
        <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          {searchQuery
            ? `Nenhuma tarefa encontrada para "${searchQuery}".`
            : emptyMessage}
        </p>
      )}

      {sortedTasks.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {sortedTasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}

function TaskItem({ task }) {
  const { updateTask, isUpdating } = useUpdateTask();
  const { deleteTask, isDeleting } = useDeleteTask();

  function handleToggle() {
    updateTask({
      taskId: task.id,
      changes: { isCompleted: !task.isCompleted },
    });
  }

  function handleDelete() {
    if (window.confirm("Tem a certeza que pretende eliminar esta tarefa?"))
      deleteTask(task.id);
  }

  return (
    <li className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-canvas/60">
      <button
        onClick={handleToggle}
        disabled={isUpdating}
        aria-label={
          task.isCompleted ? "Marcar como pendente" : "Marcar como concluída"
        }
        aria-pressed={task.isCompleted}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors disabled:cursor-wait ${
          task.isCompleted
            ? "border-accent bg-accent text-white"
            : "border-line hover:border-accent"
        }`}
      >
        {task.isCompleted && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <Link
          to={`/tarefas/${task.id}`}
          className={`block truncate font-medium hover:underline ${
            task.isCompleted
              ? "text-muted line-through decoration-accent decoration-2"
              : ""
          }`}
        >
          {task.title}
        </Link>
        {task.description && (
          <p className="truncate text-sm text-muted">{task.description}</p>
        )}
        <p className="mt-1 text-xs">
          <TaskDates task={task} />
        </p>
      </div>

      <div className="flex shrink-0 gap-1 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <IconButton
          label="Eliminar tarefa"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <Trash2 size={18} />
        </IconButton>
      </div>
    </li>
  );
}

export default Tasks;
