import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, SquarePen } from "lucide-react";
import { useTasks } from "../hooks/useTasks";
import { useEditTask } from "../hooks/useEditTask";
import { useTags } from "../hooks/useTags";
import Button from "../components/Button";
import CharCount from "../components/CharCount";
import DateRangeFields from "../components/DateRangeFields";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import PriorityBadge from "../components/PriorityBadge";
import PriorityToggle from "../components/PriorityToggle";
import TagBadge from "../components/TagBadge";
import TagPicker from "../components/TagPicker";
import TaskDates from "../components/TaskDates";
import TextExpander from "../components/TextExpander";
import { todayISO } from "../utils/dates";
import { formatDate } from "../utils/formatDate";
import { inputClass } from "../utils/styles";
import {
  findTaskBySlug,
  shortIdFromSlug,
  taskPath,
  taskSlug,
} from "../utils/taskUrl";
import { useTaskByShortId } from "../hooks/useTaskByShortId";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  validateTask,
} from "../utils/validateTask";

function TaskDetails() {
  const { taskSlug: slug } = useParams();
  const { tasks, isLoading, error } = useTasks();
  const navigate = useNavigate();
  const activeTask = findTaskBySlug(tasks, slug);
  const shortId = shortIdFromSlug(slug);
  const archived = useTaskByShortId(
    shortId,
    !isLoading && !activeTask && Boolean(shortId),
  );
  const task = activeTask ?? findTaskBySlug(archived.tasks, slug);

  const [isEditing, setIsEditing] = useState(false);

  if (isLoading || archived.isLoading) return <Loader />;

  const loadError = error ?? archived.error;
  if (loadError) return <ErrorMessage>{loadError.message}</ErrorMessage>;

  if (!task)
    return (
      <div className="space-y-4 rounded-xl border border-dashed border-line px-4 py-10 text-center">
        <p className="text-muted">Esta tarefa não existe ou foi apagada.</p>
        <Link to="/tarefas" className="font-medium text-accent hover:underline">
          Voltar às tarefas
        </Link>
      </div>
    );

  if (slug !== taskSlug(task)) return <Navigate to={taskPath(task)} replace />;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
      >
        <ChevronLeft size={16} />
        Voltar
      </button>

      <article className="space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-8">
        {isEditing ? (
          <EditTaskForm task={task} onClose={() => setIsEditing(false)} />
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <h1 className="min-w-0 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
                {task.title}
              </h1>
              <Button
                variant="secondary"
                onClick={() => setIsEditing(true)}
                aria-label="Editar tarefa"
                className="shrink-0 self-start"
              >
                <SquarePen size={16} />
                Editar
              </Button>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-medium ${
                    task.isCompleted
                      ? "bg-accent-soft text-accent"
                      : "bg-canvas text-muted"
                  }`}
                >
                  {task.isCompleted ? "Concluída" : "Pendente"}
                </span>
                {task.isPriority && <PriorityBadge />}
                {task.tags.map((tag) => (
                  <TagBadge key={tag.id} tag={tag} />
                ))}
                <span className="ml-1 text-muted">
                  Criada a {formatDate(task.createdAt)}
                </span>
              </div>
              <p>
                <TaskDates task={task} />
              </p>
            </div>

            <div className="border-t border-line pt-5">
              {task.description ? (
                <TextExpander>{task.description}</TextExpander>
              ) : (
                <p className="text-muted">Sem descrição.</p>
              )}
            </div>
          </>
        )}
      </article>
    </div>
  );
}

function EditTaskForm({ task, onClose }) {
  const { editTask, isEditing } = useEditTask();
  const { tags, isLoading: isLoadingTags } = useTags();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [dates, setDates] = useState({
    startDate: task.startDate ?? todayISO(),
    endDate: task.endDate ?? todayISO(),
  });
  const [tagIds, setTagIds] = useState(task.tags.map((tag) => tag.id));
  const [isPriority, setIsPriority] = useState(task.isPriority);
  const [error, setError] = useState("");

  function handleToggleTag(tagId) {
    setTagIds((ids) =>
      ids.includes(tagId) ? ids.filter((id) => id !== tagId) : [...ids, tagId],
    );
  }

  function handleSubmit(e) {
    e.preventDefault();

    const validationError = validateTask({
      title,
      description,
      ...dates,
      tagIds,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    editTask(
      {
        taskId: task.id,
        values: {
          title: title.trim(),
          description: description.trim(),
          ...dates,
          tagIds,
          isPriority,
        },
      },
      { onSuccess: onClose },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Título"
        maxLength={MAX_TITLE_LENGTH}
        className={`${inputClass} text-lg font-semibold`}
      />
      <div className="space-y-1.5">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-label="Descrição"
          aria-describedby="edit-task-description-count"
          maxLength={MAX_DESCRIPTION_LENGTH}
          rows={6}
          className={inputClass}
        />
        <CharCount
          id="edit-task-description-count"
          length={description.length}
          max={MAX_DESCRIPTION_LENGTH}
        />
      </div>
      <DateRangeFields
        startDate={dates.startDate}
        endDate={dates.endDate}
        onChange={setDates}
        idPrefix="edit-task"
      />
      <TagPicker
        tags={tags}
        selectedIds={tagIds}
        onToggle={handleToggleTag}
        isLoading={isLoadingTags}
      />
      <PriorityToggle
        isPriority={isPriority}
        onToggle={() => setIsPriority((value) => !value)}
      />

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
        <p
          role={error ? "alert" : undefined}
          className="flex-1 text-sm text-danger"
        >
          {error}
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button aria-label="Guardar alterações" disabled={isEditing}>
            Guardar
          </Button>
        </div>
      </div>
    </form>
  );
}

export default TaskDetails;
