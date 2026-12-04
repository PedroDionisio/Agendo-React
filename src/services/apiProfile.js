import { supabase } from "./supabase";

const AVATAR_BUCKET = "avatars";

function avatarPath(userId) {
  return `${userId}/avatar`;
}

function toProfile(row) {
  return {
    id: row.id,
    name: row.name,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    calendarView: row.calendar_view,
    taskSort: row.task_sort,
    createdAt: row.created_at,
  };
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw new Error("Não foi possível carregar o perfil.");
  return toProfile(data);
}

export async function updateProfile(userId, { name, bio }) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ name, bio })
    .eq("id", userId)
    .select()
    .single();

  if (error) throw new Error("Não foi possível guardar o perfil.");
  return toProfile(data);
}

export async function updatePreferences(userId, { calendarView, taskSort }) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ calendar_view: calendarView, task_sort: taskSort })
    .eq("id", userId)
    .select()
    .single();

  if (error) throw new Error("Não foi possível guardar a preferência.");
  return toProfile(data);
}

async function setAvatarUrl(userId, avatarUrl) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", userId)
    .select()
    .single();

  if (error) throw new Error("Não foi possível guardar a foto.");
  return toProfile(data);
}

export async function uploadAvatar(userId, image) {
  const path = avatarPath(userId);
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, image, {
      upsert: true,
      contentType: image.type,
      cacheControl: "3600",
    });

  if (error) throw new Error("Não foi possível enviar a foto.");

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  return setAvatarUrl(userId, `${data.publicUrl}?v=${Date.now()}`);
}

export async function removeAvatarFile(userId) {
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove([avatarPath(userId)]);

  if (error) throw new Error("Não foi possível remover a foto.");
}

export async function removeAvatar(userId) {
  await removeAvatarFile(userId);
  return setAvatarUrl(userId, null);
}
