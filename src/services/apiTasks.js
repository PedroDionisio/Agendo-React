import { supabase } from "./supabase";
import {
  archiveCutoff,
  ARCHIVE_PAGE_SIZE,
  completedRange,
} from "../utils/archive";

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
    .or(
      `is_completed.eq.false,completed_at.gte.${archiveCutoff().toISOString()}`,
    )
    .order("created_at");

  if (error) throw new Error("Não foi possível carregar as tarefas.");
  return data.map(toTask);
}

function escapeLike(text) {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export async function getArchivedTasks({
  page = 0,
  year,
  month,
  day,
  search,
  tagId,
}) {
  const cutoff = archiveCutoff();
  const { from, to } = completedRange({ year, month, day });
  const fields = tagId
    ? `${TASK_FIELDS}, task_tags!inner(tag_id)`
    : TASK_FIELDS;

  let query = supabase
    .from("tasks")
    .select(fields, { count: "exact" })
    .eq("is_completed", true)
    .lt("completed_at", (to && to < cutoff ? to : cutoff).toISOString());

  if (from) query = query.gte("completed_at", from.toISOString());
  if (search?.trim())
    query = query.ilike("title", `%${escapeLike(search.trim())}%`);
  if (tagId) query = query.eq("task_tags.tag_id", tagId);

  const start = page * ARCHIVE_PAGE_SIZE;
  const { data, count, error } = await query
    .order("completed_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + ARCHIVE_PAGE_SIZE - 1);

  if (error) throw new Error("Não foi possível carregar o arquivo.");
  return { tasks: data.map(toTask), total: count };
}

export async function getArchivedTasksInRange(fromDate, toDate) {
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_FIELDS)
    .eq("is_completed", true)
    .lt("completed_at", archiveCutoff().toISOString())
    .lte("start_date", toDate)
    .gte("end_date", fromDate);

  if (error)
    throw new Error("Não foi possível carregar as tarefas do calendário.");
  return data.map(toTask);
}

export async function getTaskByShortId(shortId) {
  const { data, error } = await supabase
    .from("tasks")
    .select(TASK_FIELDS)
    .gte("id", `${shortId}-0000-0000-0000-000000000000`)
    .lte("id", `${shortId}-ffff-ffff-ffff-ffffffffffff`);

  if (error) throw new Error("Não foi possível carregar a tarefa.");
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
        ? error.message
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
