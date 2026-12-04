import { Archive } from "lucide-react";
import { tagColor } from "../utils/tagColors";

function TagBadge({ tag, size = "md" }) {
  const { bg, text } = tagColor(tag.color);
  const sizes = {
    sm: "px-2 text-[11px] leading-[18px]",
    md: "px-2.5 py-0.5",
  };

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded-full font-medium ${sizes[size]}`}
      style={{ backgroundColor: bg, color: text }}
    >
      {tag.isArchived && (
        <Archive
          size={size === "sm" ? 10 : 12}
          aria-hidden="true"
          className="shrink-0"
        />
      )}
      <span className="truncate">{tag.name}</span>
      {tag.isArchived && <span className="sr-only">, arquivada</span>}
    </span>
  );
}

export default TagBadge;
