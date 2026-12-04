import { useEffect, useId, useRef } from "react";
import Button from "./Button";

function ConfirmDialog({
  isOpen,
  title,
  children,
  confirmLabel,
  confirmVariant = "danger",
  isLoading,
  isConfirmDisabled = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(
    function () {
      const dialog = dialogRef.current;
      if (isOpen && !dialog.open) dialog.showModal();
      if (!isOpen && dialog.open) dialog.close();
    },
    [isOpen],
  );

  function handleCancel(e) {
    e.preventDefault();
    if (!isLoading) onCancel();
  }

  function handleBackdropClick(e) {
    if (e.target === dialogRef.current && !isLoading) onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className="w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-surface p-0 text-ink shadow-lg backdrop:bg-black/50"
    >
      <div className="space-y-3 p-5">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <div className="space-y-3 text-sm text-muted">{children}</div>
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
            autoFocus
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            onClick={onConfirm}
            disabled={isLoading || isConfirmDisabled}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
