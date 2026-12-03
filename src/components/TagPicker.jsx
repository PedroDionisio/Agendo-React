import { Check } from "lucide-react";

function TagPicker({ tags, selectedIds, onToggle, isLoading }) {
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
        {tags.map((tag) => {
          const isSelected = selectedIds.includes(tag.id);

          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onToggle(tag.id)}
              aria-pressed={isSelected}
              className={`inline-flex min-h-[28px] items-center gap-1 rounded-full border px-3 py-0.5 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-tag/40 bg-tag-soft text-tag"
                  : "border-line text-muted hover:border-tag/40 hover:text-tag"
              }`}
            >
              {isSelected && <Check size={14} strokeWidth={3} />}
              {tag.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TagPicker;
