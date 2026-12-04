import { useState } from "react";
import { Check, X } from "lucide-react";
import ColorPicker from "./ColorPicker";
import IconButton from "./IconButton";
import { DEFAULT_TAG_COLOR } from "../utils/tagColors";

export const MAX_TAG_LENGTH = 30;

function TagNameInput({
  initialName = "",
  initialColor = DEFAULT_TAG_COLOR,
  label,
  isPending,
  error,
  onSubmit,
  onCancel,
}) {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);
  const [localError, setLocalError] = useState("");

  function submit() {
    const trimmed = name.trim();
    if (!trimmed) {
      setLocalError("Escreve um nome para a área.");
      return;
    }
    setLocalError("");
    onSubmit({ name: trimmed, color });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  }

  const message = localError || error;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_TAG_LENGTH}
          aria-label={label}
          aria-invalid={Boolean(message)}
          autoFocus
          className="h-8 w-40 rounded-full border border-control bg-surface px-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <IconButton
          type="button"
          label="Guardar área"
          onClick={submit}
          disabled={isPending}
        >
          <Check size={16} />
        </IconButton>
        <IconButton type="button" label="Cancelar" onClick={onCancel}>
          <X size={16} />
        </IconButton>
      </div>
      <ColorPicker value={color} onChange={setColor} />
      {message && (
        <p role="alert" className="text-xs text-danger">
          {message}
        </p>
      )}
    </div>
  );
}

export default TagNameInput;
