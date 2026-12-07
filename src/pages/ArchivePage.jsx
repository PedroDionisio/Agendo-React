import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Archive, RotateCcw, Search } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import TagBadge from "../components/TagBadge";
import TasksTabs from "../components/TasksTabs";
import Title from "../components/Title";
import { useArchivedTasks } from "../hooks/useArchivedTasks";
import { useTags } from "../hooks/useTags";
import { useUpdateTask } from "../hooks/useUpdateTask";
import {
  ARCHIVE_AFTER_DAYS,
  ARCHIVE_PAGE_SIZE,
  groupByMonth,
} from "../utils/archive";
import { formatDate } from "../utils/formatDate";
import { inputClass } from "../utils/styles";
import { taskPath } from "../utils/taskUrl";

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, index) =>
  String(currentYear - index),
);

function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(
    function () {
      const timer = setTimeout(() => setDebounced(value), delay);
      return () => clearTimeout(timer);
    },
    [value, delay],
  );
  return debounced;
}

function ArchivePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const year = searchParams.get("ano") ?? "";
  const month = searchParams.get("mes") ?? "";
  const day = searchParams.get("dia") ?? "";
  const tagId = searchParams.get("area") ?? "";
  const [searchText, setSearchText] = useState(
    searchParams.get("pesquisa") ?? "",
  );
  const search = useDebouncedValue(searchText);

  useEffect(
    function () {
      setSearchParams(
        (params) => {
          if (search) params.set("pesquisa", search);
          else params.delete("pesquisa");
          return params;
        },
        { replace: true },
      );
    },
    [search, setSearchParams],
  );

  const { tags } = useTags();
  const { tasks, total, isLoading, error, loadMore, hasMore, isLoadingMore } =
    useArchivedTasks({ year, month, day, search, tagId });

  const listRef = useRef(null);
  const focusIndexRef = useRef(null);

  useEffect(
    function () {
      if (focusIndexRef.current === null || isLoadingMore) return;
      const links = listRef.current?.querySelectorAll("a[data-task-link]");
      links?.[focusIndexRef.current]?.focus();
      focusIndexRef.current = null;
    },
    [tasks.length, isLoadingMore],
  );

  function updateParam(name, value) {
    setSearchParams(
      (params) => {
        if (value) params.set(name, value);
        else params.delete(name);
        if (name === "ano" && !value) params.delete("mes");
        if (name === "dia" && value) {
          params.delete("ano");
          params.delete("mes");
        }
        if ((name === "ano" || name === "mes") && value) params.delete("dia");
        return params;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchText("");
    setSearchParams({}, { replace: true });
  }

  function handleLoadMore() {
    focusIndexRef.current = tasks.length;
    loadMore();
  }

  const isFiltered = Boolean(year || month || day || tagId || searchText);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Title>Tarefas</Title>
        <TasksTabs />
      </div>

      <p className="text-sm text-muted">
        As tarefas concluídas há mais de {ARCHIVE_AFTER_DAYS} dias ficam aqui.
        Podes procurá-las e reabri-las.
      </p>

      <div className="space-y-2">
        <div className="relative">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            placeholder="Pesquisar no arquivo..."
            aria-label="Pesquisar no arquivo"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <FilterField label="Ano" htmlFor="archive-year">
            <select
              id="archive-year"
              value={year}
              onChange={(e) => updateParam("ano", e.target.value)}
              className={inputClass}
            >
              <option value="">Todos os anos</option>
              {YEARS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Mês" htmlFor="archive-month">
            <select
              id="archive-month"
              value={month}
              disabled={!year}
              onChange={(e) => updateParam("mes", e.target.value)}
              className={`${inputClass} disabled:opacity-60`}
            >
              <option value="">Todos os meses</option>
              {MONTHS.map((label, index) => (
                <option key={label} value={String(index + 1)}>
                  {label}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Concluída no dia" htmlFor="archive-day">
            <input
              id="archive-day"
              type="date"
              value={day}
              onChange={(e) => updateParam("dia", e.target.value)}
              className={inputClass}
            />
          </FilterField>

          <FilterField label="Área" htmlFor="archive-area">
            <select
              id="archive-area"
              value={tagId}
              onChange={(e) => updateParam("area", e.target.value)}
              className={inputClass}
            >
              <option value="">Todas as áreas</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                  {tag.isArchived ? " (arquivada)" : ""}
                </option>
              ))}
            </select>
          </FilterField>
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-accent hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {error && <ErrorMessage>{error.message}</ErrorMessage>}
      {isLoading && <Loader />}

      {!isLoading && !error && tasks.length === 0 && (
        <div className="space-y-2 rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          <Archive size={20} aria-hidden="true" className="mx-auto" />
          <p>
            {isFiltered
              ? "Nenhuma tarefa arquivada corresponde aos filtros."
              : `Ainda não tens tarefas arquivadas. As tarefas concluídas há mais de ${ARCHIVE_AFTER_DAYS} dias aparecem aqui.`}
          </p>
        </div>
      )}

      {tasks.length > 0 && (
        <div ref={listRef} className="space-y-5">
          {groupByMonth(tasks).map((group) => (
            <section
              key={group.label}
              aria-label={group.label}
              className="space-y-2"
            >
              <h2 className="text-sm font-semibold text-muted first-letter:uppercase">
                {group.label}
              </h2>
              <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                {group.tasks.map((task) => (
                  <ArchivedTask key={task.id} task={task} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {total > 0 && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-muted" aria-live="polite">
            A mostrar {tasks.length} de {total}
          </p>
          {hasMore && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="rounded-md border border-control bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas disabled:opacity-60"
            >
              {isLoadingMore
                ? "A carregar..."
                : `Ver mais ${Math.min(ARCHIVE_PAGE_SIZE, total - tasks.length)}`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function FilterField({ label, htmlFor, children }) {
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

function ArchivedTask({ task }) {
  const { updateTask, isUpdating } = useUpdateTask();

  function handleReopen() {
    updateTask(
      { taskId: task.id, changes: { isCompleted: false } },
      { onSuccess: () => toast.success("Tarefa reaberta.") },
    );
  }

  return (
    <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-1">
        <Link
          to={taskPath(task)}
          data-task-link
          className="block break-words font-medium text-ink hover:text-accent"
        >
          {task.title}
        </Link>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span>
            {task.completedAt
              ? `Concluída a ${formatDate(task.completedAt)}`
              : "Concluída"}
          </span>
          {task.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} size="sm" />
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={handleReopen}
        disabled={isUpdating}
        aria-label={`Reabrir ${task.title}`}
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-control px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-canvas disabled:opacity-60 sm:self-center"
      >
        <RotateCcw size={14} aria-hidden="true" />
        Reabrir
      </button>
    </li>
  );
}

export default ArchivePage;
