import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Search, Star, Trash2 } from "lucide-react";
import IconButton from "./IconButton";
import Loader from "./Loader";
import ConfirmDialog from "./ConfirmDialog";
import TaskDates from "./TaskDates";
import { isOnDay, todayISO } from "../utils/dates";
import { inputClass, selectClass } from "../utils/styles";
import { useTasks } from "../hooks/useTasks";
import { taskPath } from "../utils/taskUrl";
import { useUpdateTask } from "../hooks/useUpdateTask";
import { useDeleteTask } from "../hooks/useDeleteTask";

const FILTERS = [
  {
    value: "todas",
    label: "Todas",
    emptyMessage: "Ainda não tens tarefas. Cria a primeira acima.",
  },
  {
    value: "hoje",
    label: "Hoje",
    emptyMessage: "Não tens tarefas para hoje.",
  },
  {
    value: "pendentes",
    label: "Pendentes",
    emptyMessage: "Não tens tarefas pendentes.",
  },
  {
    value: "concluidas",
    label: "Concluídas",
    emptyMessage: "Ainda não concluíste nenhuma tarefa.",
  },
];

const SORT_OPTIONS = [
  { value: "criacao", label: "Ordem de criação" },
  { value: "prazo", label: "Por prazo" },
  { value: "prioridade", label: "Por prioridade" },
  { value: "titulo", label: "Por título" },
];

function compareDeadline(a, b) {
  return (a.endDate ?? "9999-12-31").localeCompare(b.endDate ?? "9999-12-31");
}

function readParam(searchParams, name, options) {
  const value = searchParams.get(name);
  return options.some((option) => option.value === value)
    ? value
    : options[0].value;
}

function Tasks() {
  const { tasks, isLoading } = useTasks();
  const [searchParams, setSearchParams] = useSearchParams();

  const filter = readParam(searchParams, "filtro", FILTERS);
  const sortBy = readParam(searchParams, "ordem", SORT_OPTIONS);
  const searchQuery = searchParams.get("pesquisa") ?? "";

  function updateParam(name, value, defaultValue) {
    setSearchParams(
      (params) => {
        if (!value || value === defaultValue) params.delete(name);
        else params.set(name, value);
        return params;
      },
      { replace: true },
    );
  }

  const numCompleted = tasks.filter((task) => task.isCompleted).length;
  const numTotal = tasks.length;
  const percentCompleted = numTotal
    ? Math.round((numCompleted / numTotal) * 100)
    : 0;

  const today = todayISO();
  const filteredTasks = tasks
    .filter((task) => {
      if (filter === "hoje") return isOnDay(task, today);
      if (filter === "pendentes") return !task.isCompleted;
      if (filter === "concluidas") return task.isCompleted;
      return true;
    })
    .filter((task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase()),
    );

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "titulo") return a.title.localeCompare(b.title);
    if (sortBy === "prazo") return compareDeadline(a, b);
    if (sortBy === "prioridade")
      return Number(b.isPriority) - Number(a.isPriority) || compareDeadline(a, b);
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
            onChange={(e) => updateParam("pesquisa", e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex w-full rounded-md border border-line bg-surface p-0.5 sm:w-auto">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => updateParam("filtro", value, "todas")}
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
            onChange={(e) => updateParam("ordem", e.target.value, "criacao")}
            className={selectClass}
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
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
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  function handleToggle() {
    updateTask({
      taskId: task.id,
      changes: { isCompleted: !task.isCompleted },
    });
  }

  function handleTogglePriority() {
    updateTask({
      taskId: task.id,
      changes: { isPriority: !task.isPriority },
    });
  }

  function handleDelete() {
    deleteTask(task.id, { onSuccess: () => setIsConfirmOpen(false) });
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
          to={taskPath(task)}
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

      <div className="flex shrink-0 gap-1">
        <div
          className={
            task.isPriority
              ? ""
              : "sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
          }
        >
          <IconButton
            label="Prioritária"
            aria-pressed={task.isPriority}
            onClick={handleTogglePriority}
            disabled={isUpdating}
          >
            <Star
              size={18}
              className={task.isPriority ? "fill-amber-400 text-amber-600" : ""}
            />
          </IconButton>
        </div>
        <div className="sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <IconButton
            label="Eliminar tarefa"
            onClick={() => setIsConfirmOpen(true)}
            disabled={isDeleting}
          >
            <Trash2 size={18} />
          </IconButton>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Apagar tarefa?"
        confirmLabel="Apagar"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
      >
        A tarefa <strong className="font-medium text-ink">{task.title}</strong>{" "}
        vai ser apagada. Esta ação não pode ser desfeita.
      </ConfirmDialog>
    </li>
  );
}

export default Tasks;
