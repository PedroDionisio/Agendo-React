import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createTag,
  deleteTag,
  setTagArchived,
  updateTag,
} from "../services/apiTags";

function useTagMutation(mutationFn, successMessage) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn,
    onSuccess: () => {
      if (successMessage) toast.success(successMessage);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tags"] }),
        queryClient.invalidateQueries({ queryKey: ["tasks"] }),
      ]);
    },
  });

  return { mutate, isPending };
}

export function useCreateTag() {
  const { mutate, isPending } = useTagMutation(createTag, "Área criada.");
  return { createTag: mutate, isCreating: isPending };
}

export function useUpdateTag() {
  const { mutate, isPending } = useTagMutation(
    ({ tagId, values }) => updateTag(tagId, values),
    "Área guardada.",
  );
  return { updateTag: mutate, isUpdating: isPending };
}

export function useDeleteTag() {
  const { mutate, isPending } = useTagMutation(deleteTag, "Área apagada.");
  return { deleteTag: mutate, isDeleting: isPending };
}

export function useArchiveTag() {
  const { mutate, isPending } = useTagMutation(
    (tagId) => setTagArchived(tagId, true),
    "Área arquivada.",
  );
  return { archiveTag: mutate, isArchiving: isPending };
}

export function useRestoreTag() {
  const { mutate, isPending } = useTagMutation(
    (tagId) => setTagArchived(tagId, false),
    "Área restaurada.",
  );
  return { restoreTag: mutate, isRestoring: isPending };
}
