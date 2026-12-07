import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Search, Star, Trash2 } from "lucide-react";
import IconButton from "./IconButton";
import TodayProgress from "./TodayProgress";
import Loader from "./Loader";
import ConfirmDialog from "./ConfirmDialog";
import TagBadge from "./TagBadge";
import TaskDates from "./TaskDates";
import { todayISO } from "../utils/dates";
import { matchesDeadline, NEXT_DAYS } from "../utils/taskFilters";
import { inputClass, selectClass } from "../utils/styles";
import { useTasks } from "../hooks/useTasks";
import { taskPath } from "../utils/taskUrl";
import { SORT_OPTIONS, sortTasks } from "../utils/taskSort";
import { useAuth } from "../contexts/AuthContext";
import { useUpdateTask } from "../hooks/useUpdateTask";
import { useDeleteTask } from "../hooks/useDeleteTask";

const FILTERS = [
  {
    value: "todas",
    label: "Todas",
    emptyMessage: "Ainda não tens tarefas. Cria a primeira acima.",
  },
  {
    value: "pendentes",
    label: "Pendentes",
    emptyMessage: "Não tens tarefas pendentes.",
  },
  {
    value: "concluidas",
    label: "Concluídas",
    emptyMessage: "Não concluíste nenhuma tarefa nos últimos 30 dias.",
  },
];

const PAGE_SIZE = 25;

function pendingFirst(tasks, sortBy) {
  const pending = tasks.filter((task) => !task.isCompleted);
  const completed = tasks.filter((task) => task.isCompleted);
  if (sortBy === "criacao")
    completed.sort((a, b) =>
      (b.completedAt ?? "").localeCompare(a.completedAt ?? ""),
    );
  return [...pending, ...completed];
}

const DEADLINE_OPTIONS = [
  { value: "qualquer", label: "Qualquer prazo" },
  { value: "hoje", label: "Hoje" },
  { value: "proximos", label: `Próximos ${NEXT_DAYS} dias` },
  { value: "atrasadas", label: "Atrasadas" },
  { value: "sem-prazo", label: "Sem prazo" },
];

function readParam(searchParams, name, options, fallback = options[0].value) {
  const value = searchParams.get(name);
  return options.some((option) => option.value === value) ? value : fallback;
}

function Tasks() {
  const { tasks, isLoading } = useTasks();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const listKey = searchParams.toString();
  const [pagination, setPagination] = useState({
    key: listKey,
    count: PAGE_SIZE,
  });
  const visibleCount =
    pagination.key === listKey ? pagination.count : PAGE_SIZE;
  const listRef = useRef(null);
  const focusIndexRef = useRef(null);

  function setVisibleCount(update) {
    setPagination({ key: listKey, count: update(visibleCount) });
  }

  const filter = readParam(searchParams, "filtro", FILTERS);
  const deadline = readParam(searchParams, "prazo", DEADLINE_OPTIONS);
  const sortBy = readParam(searchParams, "ordem", SORT_OPTIONS, user.taskSort);
  const onlyPriority = searchParams.get("prioritarias") === "sim";
  const searchQuery = searchParams.get("pesquisa") ?? "";
  const hasExtraFilters = deadline !== "qualquer" || onlyPriority;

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

  const today = todayISO();
  const filteredTasks = tasks
    .filter((task) => {
      if (filter === "pendentes") return !task.isCompleted;
      if (filter === "concluidas") return task.isCompleted;
      return true;
    })
    .filter((task) => matchesDeadline(task, deadline, today))
    .filter((task) => !onlyPriority || task.isPriority)
    .filter((task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase()),
    );

  const sortedTasks = pendingFirst(sortTasks(filteredTasks, sortBy), sortBy);
  const visibleTasks = sortedTasks.slice(0, visibleCount);
  const remaining = sortedTasks.length - visibleTasks.length;

  function showMore() {
    focusIndexRef.current = visibleCount;
    setVisibleCount((count) => count + PAGE_SIZE);
  }

  useEffect(
    function () {
      if (focusIndexRef.current === null) return;
      const items = listRef.current?.querySelectorAll(":scope > li");
      items?.[focusIndexRef.current]?.querySelector("a")?.focus();
      focusIndexRef.current = null;
    },
    [visibleCount],
  );

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  let emptyMessage = FILTERS.find((f) => f.value === filter).emptyMessage;
  if (hasExtraFilters) emptyMessage = "Nenhuma tarefa corresponde aos filtros.";
  if (searchQuery)
    emptyMessage = `Nenhuma tarefa encontrada para "${searchQuery}".`;
  const isFiltered = searchParams.toString() !== "";

  return (
    <section className="space-y-4">
      {tasks.length > 0 && <TodayProgress tasks={tasks} />}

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

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex w-full rounded-md border border-line bg-surface p-0.5 sm:w-auto">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => updateParam("filtro", value, "todas")}
                aria-pressed={filter === value}
                className={`flex-1 rounded px-3 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
                  filter === value
                    ? "bg-accent text-on-accent"
                    : "text-muted hover:text-accent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={() =>
              updateParam("prioritarias", onlyPriority ? "" : "sim")
            }
            aria-pressed={onlyPriority}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              onlyPriority
                ? "border-star-line/50 bg-warning-soft text-warning"
                : "border-line bg-surface text-muted hover:text-warning"
            }`}
          >
            <Star
              size={14}
              aria-hidden="true"
              className={onlyPriority ? "fill-star text-star-line" : ""}
            />
            Prioritárias
          </button>

          <div className="flex w-full flex-col gap-2 min-[400px]:flex-row sm:ml-auto sm:w-auto">
            <select
              value={deadline}
              aria-label="Filtrar por prazo"
              onChange={(e) => updateParam("prazo", e.target.value, "qualquer")}
              className={`${selectClass} min-[400px]:flex-1 sm:flex-none`}
            >
              {DEADLINE_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              aria-label="Ordenar tarefas"
              onChange={(e) =>
                updateParam("ordem", e.target.value, user.taskSort)
              }
              className={`${selectClass} min-[400px]:flex-1 sm:flex-none`}
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isFiltered && (
          <button
            onClick={clearFilters}
            className="text-sm font-medium text-accent hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {isLoading && <Loader />}

      {!isLoading && sortedTasks.length === 0 && (
        <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          {emptyMessage}
        </p>
      )}

      {visibleTasks.length > 0 && (
        <ul
          ref={listRef}
          className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface"
        >
          {visibleTasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      )}

      {sortedTasks.length > PAGE_SIZE && (
        <div className="flex flex-col items-center gap-2 pt-1">
          <p className="text-sm text-muted" aria-live="polite">
            A mostrar {visibleTasks.length} de {sortedTasks.length}
          </p>
          {remaining > 0 && (
            <button
              type="button"
              onClick={showMore}
              className="rounded-md border border-control bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas"
            >
              Ver mais {Math.min(PAGE_SIZE, remaining)}
            </button>
          )}
        </div>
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
            ? "border-accent bg-accent text-on-accent"
            : "border-control hover:border-accent"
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
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
          <TaskDates task={task} />
          {task.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} size="sm" />
          ))}
        </div>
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
              className={task.isPriority ? "fill-star text-star-line" : ""}
            />
          </IconButton>
        </div>
        <div className="sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <IconButton
            label="Apagar tarefa"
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
