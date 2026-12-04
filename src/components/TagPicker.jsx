import { useState } from "react";
import { Archive, Check, Plus } from "lucide-react";
import TagNameInput from "./TagNameInput";
import { useCreateTag } from "../hooks/useTagMutations";
import { tagColor } from "../utils/tagColors";

function TagPicker({ tags, selectedIds, onToggle, isLoading }) {
  const { createTag, isCreating } = useCreateTag();
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");

  function handleCreate(values) {
    createTag(values, {
      onSuccess: (tag) => {
        onToggle(tag.id);
        setIsAdding(false);
        setError("");
      },
      onError: (err) => setError(err.message),
    });
  }

  function handleCancel() {
    setIsAdding(false);
    setError("");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span id="tag-picker-label" className="text-xs font-medium text-muted">
        Área
      </span>

      {isLoading && <span className="text-xs text-muted">A carregar...</span>}

      <div
        role="group"
        aria-labelledby="tag-picker-label"
        className="flex flex-wrap gap-2"
      >
        {tags
          .filter((tag) => !tag.isArchived || selectedIds.includes(tag.id))
          .map((tag) => {
            const isSelected = selectedIds.includes(tag.id);
            const color = tagColor(tag.color);

            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onToggle(tag.id)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-3 py-0.5 text-sm font-medium transition-colors ${
                  isSelected
                    ? ""
                    : "border-control text-muted hover:border-ink hover:text-ink"
                }`}
                style={
                  isSelected
                    ? { backgroundColor: color.bg, color: color.text, borderColor: color.solid }
                    : undefined
                }
              >
                {isSelected ? (
                  <Check size={14} strokeWidth={3} />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: color.solid }}
                  />
                )}
                {tag.isArchived && <Archive size={12} aria-hidden="true" />}
                {tag.name}
                {tag.isArchived && <span className="sr-only">, arquivada</span>}
              </button>
            );
          })}
      </div>

      {isAdding ? (
        <TagNameInput
          label="Nome da nova área"
          isPending={isCreating}
          error={error}
          onSubmit={handleCreate}
          onCancel={handleCancel}
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-dashed border-control px-3 py-0.5 text-sm font-medium text-muted transition-colors hover:border-ink hover:text-ink"
        >
          <Plus size={14} />
          Nova área
        </button>
      )}
    </div>
  );
}

export default TagPicker;
