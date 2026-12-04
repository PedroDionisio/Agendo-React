import { useState } from "react";
import {
  ChevronRight,
  Lock,
  Plus,
  SquarePen,
  Trash2,
} from "lucide-react";
import Button from "./Button";
import DeleteAreaDialog from "./DeleteAreaDialog";
import IconButton from "./IconButton";
import TagBadge from "./TagBadge";
import TagNameInput from "./TagNameInput";
import { useTags } from "../hooks/useTags";
import { useTasks } from "../hooks/useTasks";
import {
  useCreateTag,
  useRestoreTag,
  useUpdateTag,
} from "../hooks/useTagMutations";
import { tagColor } from "../utils/tagColors";

function MyAreas() {
  const { tags } = useTags();
  const { tasks } = useTasks();
  const { createTag, isCreating } = useCreateTag();
  const [isAdding, setIsAdding] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [error, setError] = useState("");

  const activeTags = tags.filter((tag) => !tag.isArchived);
  const archivedTags = tags.filter((tag) => tag.isArchived);
  const destinations = [
    ...activeTags.filter((tag) => tag.isSystem),
    ...activeTags.filter((tag) => !tag.isSystem),
  ];

  function statsOf(tagId) {
    const withTag = tasks.filter((task) =>
      task.tags.some((tag) => tag.id === tagId),
    );
    return {
      usage: withTag.length,
      orphans: withTag.filter((task) => task.tags.length === 1).length,
    };
  }

  function handleCreate(values) {
    createTag(values, {
      onSuccess: () => {
        setIsAdding(false);
        setError("");
      },
      onError: (err) => setError(err.message),
    });
  }

  function renderRow(tag) {
    return (
      <AreaRow
        key={tag.id}
        tag={tag}
        {...statsOf(tag.id)}
        destinations={destinations.filter((other) => other.id !== tag.id)}
      />
    );
  }

  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-5 sm:p-8">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">As minhas áreas</h2>
        <p className="text-sm text-muted">
          As áreas Pessoal e Trabalho já vêm com a app. Cria as tuas para
          projetos, estudos ou outras necessidades.
        </p>
      </div>

      <ul className="divide-y divide-line rounded-lg border border-line">
        {activeTags.map(renderRow)}
      </ul>

      {isAdding ? (
        <TagNameInput
          label="Nome da nova área"
          isPending={isCreating}
          error={error}
          onSubmit={handleCreate}
          onCancel={() => {
            setIsAdding(false);
            setError("");
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
        >
          <Plus size={16} />
          Nova área
        </button>
      )}

      {archivedTags.length > 0 && (
        <div className="space-y-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setShowArchived((value) => !value)}
            aria-expanded={showArchived}
            aria-controls="areas-arquivadas"
            className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
          >
            <ChevronRight
              size={16}
              aria-hidden="true"
              className={`transition-transform ${showArchived ? "rotate-90" : ""}`}
            />
            Arquivadas ({archivedTags.length})
          </button>

          {showArchived && (
            <ul
              id="areas-arquivadas"
              className="divide-y divide-line rounded-lg border border-dashed border-line bg-canvas/50"
            >
              {archivedTags.map(renderRow)}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

function AreaRow({ tag, usage, orphans, destinations }) {
  const { updateTag, isUpdating } = useUpdateTag();
  const { restoreTag, isRestoring } = useRestoreTag();
  const [isEditing, setIsEditing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);
  const [error, setError] = useState("");

  const usageText =
    usage === 0
      ? "Sem tarefas"
      : `${usage} ${usage === 1 ? "tarefa" : "tarefas"}`;

  function handleSave(values) {
    updateTag(
      { tagId: tag.id, values },
      {
        onSuccess: () => {
          setIsEditing(false);
          setError("");
        },
        onError: (err) => setError(err.message),
      },
    );
  }

  function openDialog() {
    setDialogKey((key) => key + 1);
    setIsDialogOpen(true);
  }

  if (isEditing)
    return (
      <li className="px-4 py-3">
        <TagNameInput
          initialName={tag.name}
          initialColor={tag.color}
          label={`Nome da área ${tag.name}`}
          isPending={isUpdating}
          error={error}
          onSubmit={handleSave}
          onCancel={() => {
            setIsEditing(false);
            setError("");
          }}
        />
      </li>
    );

  return (
    <li className="space-y-1 px-4 py-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: tagColor(tag.color).solid }}
        />
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5">
          <span className="min-w-0 max-w-full text-sm">
            <TagBadge tag={tag} />
          </span>
          <span className="whitespace-nowrap text-xs text-muted">
            {usageText}
          </span>
        </div>

        {tag.isSystem && (
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted">
            <Lock size={12} aria-hidden="true" />
            Da app
          </span>
        )}

        {!tag.isSystem && (
          <div className="flex shrink-0 items-center gap-1">
            {tag.isArchived ? (
              <Button
                variant="ghost"
                className="px-2 py-1 text-xs"
                onClick={() => restoreTag(tag.id)}
                disabled={isRestoring}
              >
                Restaurar
              </Button>
            ) : (
              <IconButton
                label={`Editar ${tag.name}`}
                onClick={() => setIsEditing(true)}
              >
                <SquarePen size={16} />
              </IconButton>
            )}
            <IconButton label={`Apagar ${tag.name}`} onClick={openDialog}>
              <Trash2 size={16} />
            </IconButton>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}

      {!tag.isSystem && (
        <DeleteAreaDialog
          key={dialogKey}
          isOpen={isDialogOpen}
          tag={tag}
          usage={usage}
          orphans={orphans}
          destinations={destinations}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </li>
  );
}

export default MyAreas;
