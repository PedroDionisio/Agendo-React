import { supabase } from "./supabase";

export async function getTags() {
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, user_id")
    .order("name");

  if (error) throw new Error("Não foi possível carregar as áreas.");

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    isSystem: row.user_id === null,
  }));
}
