import { supabase } from "./supabase";

const LIMIT_REACHED = "54000";
const TASK_FIELDS = "*, tags(id, name, color, archived_at)";

function toTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    isCompleted: row.is_completed,
    isPriority: row.is_priority,
    startDate: row.start_date,
    endDate: row.end_date,
    tags: row.tags
      .map((tag) => ({
        id: tag.id,
        name: tag.name,
        color: tag.color,
        isArchived: Boolean(tag.archived_at),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

function toRow(changes) {
  const row = {};
  if ("title" in changes) row.title = changes.title;
  if ("description" in changes) row.description = changes.description;
  if ("isCompleted" in changes) row.is_completed = changes.isCompleted;
  if ("isPriority" in changes) row.is_priority = changes.isPriority;
  return row;
}

export async function getTasks() {
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_FIELDS)
    .order("created_at");

  if (error) throw new Error("Não foi possível carregar as tarefas.");
  return data.map(toTask);
}

export async function createTask({
  title,
  description,
  startDate,
  endDate,
  tagIds,
  isPriority,
}) {
  const { data, error } = await supabase.rpc("create_task", {
    p_title: title,
    p_description: description,
    p_start_date: startDate,
    p_end_date: endDate,
    p_tag_ids: tagIds,
    p_is_priority: isPriority,
  });

  if (error)
    throw new Error(
      error.code === LIMIT_REACHED
        ? "Chegaste ao limite de 1000 tarefas. Apaga tarefas concluídas que já não precisas para criar novas."
        : "Não foi possível criar a tarefa.",
    );
  return data;
}

export async function updateTask(taskId, changes) {
  const { error } = await supabase
    .from("tasks")
    .update(toRow(changes))
    .eq("id", taskId);

  if (error) throw new Error("Não foi possível guardar a tarefa.");
}

export async function deleteTask(taskId) {
  const { error } = await supabase.from("tasks").delete().eq("id", taskId);

  if (error) throw new Error("Não foi possível apagar a tarefa.");
}

export async function editTask(
  taskId,
  { title, description, startDate, endDate, tagIds, isPriority },
) {
  const { error } = await supabase.rpc("update_task", {
    p_task_id: taskId,
    p_title: title,
    p_description: description,
    p_start_date: startDate,
    p_end_date: endDate,
    p_tag_ids: tagIds,
    p_is_priority: isPriority,
  });

  if (error) throw new Error("Não foi possível guardar a tarefa.");
}
