import { useState } from "react";
import { Plus } from "lucide-react";
import Button from "./Button";
import CharCount from "./CharCount";
import DateRangeFields from "./DateRangeFields";
import PriorityToggle from "./PriorityToggle";
import TagPicker from "./TagPicker";
import { useCreateTask } from "../hooks/useCreateTask";
import { useTags } from "../hooks/useTags";
import { todayISO } from "../utils/dates";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  validateTask,
} from "../utils/validateTask";

function AddTask() {
  const { createTask, isCreating } = useCreateTask();
  const { tags, isLoading: isLoadingTags } = useTags();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dates, setDates] = useState({
    startDate: todayISO(),
    endDate: todayISO(),
  });
  const [tagIds, setTagIds] = useState([]);
  const [isPriority, setIsPriority] = useState(false);
  const [error, setError] = useState("");

  function handleToggleTag(tagId) {
    setTagIds((ids) =>
      ids.includes(tagId) ? ids.filter((id) => id !== tagId) : [...ids, tagId],
    );
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setDates({ startDate: todayISO(), endDate: todayISO() });
    setTagIds([]);
    setIsPriority(false);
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
    createTask(
      {
        title: title.trim(),
        description: description.trim(),
        ...dates,
        tagIds,
        isPriority,
      },
      { onSuccess: resetForm },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-line bg-surface p-4 sm:p-5"
    >
      <input
        type="text"
        placeholder="Nova tarefa"
        aria-label="Título da tarefa"
        maxLength={MAX_TITLE_LENGTH}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-transparent text-lg font-medium placeholder:text-muted focus:outline-none"
      />
      <input
        type="text"
        placeholder="Descrição (opcional)"
        aria-label="Descrição da tarefa"
        aria-describedby={
          description ? "new-task-description-count" : undefined
        }
        maxLength={MAX_DESCRIPTION_LENGTH}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="mt-1 w-full bg-transparent py-1 text-sm placeholder:text-muted focus:outline-none"
      />
      {description && (
        <CharCount
          id="new-task-description-count"
          length={description.length}
          max={MAX_DESCRIPTION_LENGTH}
        />
      )}

      <div className="mt-4 space-y-4 border-t border-line pt-4">
        <DateRangeFields
          startDate={dates.startDate}
          endDate={dates.endDate}
          onChange={setDates}
          idPrefix="new-task"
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
      </div>

      <div className="mt-4 flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
        <p
          role={error ? "alert" : undefined}
          className="flex-1 text-sm text-danger"
        >
          {error}
        </p>
        <Button disabled={isCreating} className="w-full sm:w-auto">
          <Plus size={16} />
          Adicionar tarefa
        </Button>
      </div>
    </form>
  );
}

export default AddTask;
