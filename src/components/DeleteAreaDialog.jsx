import { useId, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { useArchiveTag, useDeleteTag } from "../hooks/useTagMutations";
import { selectClass } from "../utils/styles";

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function DeleteAreaDialog({
  isOpen,
  tag,
  usage,
  orphans,
  destinations,
  onClose,
}) {
  const id = useId();
  const { archiveTag, isArchiving } = useArchiveTag();
  const { deleteTag, isDeleting } = useDeleteTag();
  const canArchive = !tag.isArchived && usage > 0;
  const [mode, setMode] = useState(canArchive ? "arquivar" : "apagar");
  const [replacementId, setReplacementId] = useState(destinations[0]?.id ?? "");

  const isWorking = isArchiving || isDeleting;
  const options = { onSuccess: onClose };

  function handleConfirm() {
    if (mode === "arquivar") archiveTag(tag.id, options);
    else
      deleteTag(
        { tagId: tag.id, replacementId: orphans > 0 ? replacementId : null },
        options,
      );
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={`Apagar "${tag.name}"?`}
      confirmLabel={mode === "arquivar" ? "Arquivar" : "Apagar"}
      confirmVariant={mode === "arquivar" ? "primary" : "danger"}
      isLoading={isWorking}
      onConfirm={handleConfirm}
      onCancel={onClose}
    >
      {usage === 0 ? (
        <p>Esta área não está em nenhuma tarefa e vai ser apagada.</p>
      ) : (
        <>
          <p>Esta área está em {plural(usage, "tarefa", "tarefas")}.</p>

          {canArchive && (
            <fieldset className="space-y-2">
              <legend className="sr-only">O que fazer com a área</legend>
              <Option
                groupId={id}
                value="arquivar"
                mode={mode}
                onChange={setMode}
                title="Arquivar (recomendado para projetos terminados)"
                description="As tarefas ficam com a área. Deixa de aparecer quando crias tarefas e no gráfico do Início. Podes restaurá-la quando quiseres."
              />
              <Option
                groupId={id}
                value="apagar"
                mode={mode}
                onChange={setMode}
                title="Apagar"
                description={`A área sai ${usage === 1 ? "da tarefa" : `das ${usage} tarefas`}.`}
              />
            </fieldset>
          )}

          {mode === "apagar" && !canArchive && (
            <p>
              A área sai {usage === 1 ? "da tarefa" : `das ${usage} tarefas`}.
            </p>
          )}

          {mode === "apagar" && orphans > 0 && (
            <div className="space-y-1.5 rounded-lg bg-canvas p-3">
              <label htmlFor={`${id}-destino`} className="block text-ink">
                {orphans === 1
                  ? "1 tarefa fica sem nenhuma área e passa para:"
                  : `${orphans} tarefas ficam sem nenhuma área e passam para:`}
              </label>
              <select
                id={`${id}-destino`}
                value={replacementId}
                onChange={(e) => setReplacementId(e.target.value)}
                className={selectClass}
              >
                {destinations.map((destination) => (
                  <option key={destination.id} value={destination.id}>
                    {destination.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      )}
    </ConfirmDialog>
  );
}

function Option({ groupId, value, mode, onChange, title, description }) {
  const id = `${groupId}-${value}`;

  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors ${
        mode === value ? "border-accent bg-accent-soft/40" : "border-line"
      }`}
    >
      <input
        id={id}
        type="radio"
        name={`${groupId}-acao`}
        value={value}
        checked={mode === value}
        onChange={() => onChange(value)}
        className="mt-1 accent-accent"
      />
      <span>
        <span className="block font-medium text-ink">{title}</span>
        <span className="block text-xs">{description}</span>
      </span>
    </label>
  );
}

export default DeleteAreaDialog;
