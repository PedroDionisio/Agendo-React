import { supabase } from "./supabase";

export async function getTags() {
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, color, user_id, archived_at")
    .order("name");

  if (error) throw new Error("Não foi possível carregar as áreas.");

  return data.map(toTag);
}

const TAG_ERRORS = {
  23505: "Já existe uma área com esse nome.",
  23503: "Esta área está a ser usada por tarefas.",
  54000:
    "Chegaste ao limite de 50 áreas. Apaga as áreas arquivadas que já não usas para criar novas.",
};

function toTag(row) {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    isSystem: row.user_id === null,
    isArchived: Boolean(row.archived_at),
  };
}

export async function createTag({ name, color }) {
  const { data, error } = await supabase
    .from("tags")
    .insert({ name, color })
    .select("id, name, color, user_id, archived_at")
    .single();

  if (error)
    throw new Error(TAG_ERRORS[error.code] ?? "Não foi possível criar a área.");
  return toTag(data);
}

export async function updateTag(tagId, { name, color }) {
  const { error } = await supabase
    .from("tags")
    .update({ name, color })
    .eq("id", tagId);

  if (error)
    throw new Error(
      TAG_ERRORS[error.code] ?? "Não foi possível guardar a área.",
    );
}

export async function setTagArchived(tagId, isArchived) {
  const { error } = await supabase
    .from("tags")
    .update({ archived_at: isArchived ? new Date().toISOString() : null })
    .eq("id", tagId);

  if (error)
    throw new Error(
      isArchived
        ? "Não foi possível arquivar a área."
        : "Não foi possível restaurar a área.",
    );
}

export async function deleteTag({ tagId, replacementId }) {
  const { error } = await supabase.rpc("delete_tag", {
    p_tag_id: tagId,
    p_replacement_tag_id: replacementId ?? null,
  });

  if (error) throw new Error("Não foi possível apagar a área.");
}
