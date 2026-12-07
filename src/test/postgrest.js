// Aplica os filtros, a ordem e a paginação que o supabase-js envia no URL,
// como o PostgREST faria, sobre as tarefas da base de dados falsa.

function cellValue(task, column) {
  if (column === "task_tags.tag_id") return task.tagIds;
  return task[column];
}

function matches(task, column, expr) {
  const dot = expr.indexOf(".");
  const op = expr.slice(0, dot);
  const raw = expr.slice(dot + 1);
  const value = cellValue(task, column);
  if (column === "task_tags.tag_id") return value.includes(raw);
  if (op === "is") return raw === "null" ? value == null : String(value) === raw;
  if (value == null) return false;
  const v = typeof value === "boolean" ? String(value) : String(value);
  if (op === "eq") return v === raw;
  if (op === "lt") return v < raw;
  if (op === "lte") return v <= raw;
  if (op === "gt") return v > raw;
  if (op === "gte") return v >= raw;
  if (op === "ilike") {
    let pattern = "";
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (c === "\\" && i + 1 < raw.length) pattern += "\\" + raw[++i];
      else if (c === "%") pattern += ".*";
      else if (c === "_") pattern += ".";
      else pattern += c.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    }
    return new RegExp("^" + pattern + "$", "is").test(v);
  }
  return true;
}

export function queryTasks(rows, url) {
  const skip = new Set(["select", "order", "offset", "limit", "or"]);
  let result = rows.filter((task) => {
    for (const [key, expr] of url.searchParams) {
      if (skip.has(key)) continue;
      if (!matches(task, key, expr)) return false;
    }
    const or = url.searchParams.get("or");
    if (or) {
      const parts = or.replace(/^\(|\)$/g, "").split(",");
      if (!parts.some((part) => { const i = part.indexOf("."); return matches(task, part.slice(0, i), part.slice(i + 1)); })) return false;
    }
    return true;
  });
  const order = (url.searchParams.get("order") || "created_at.asc").split(",").map((o) => o.split("."));
  result.sort((a, b) => {
    for (const [col, dir] of order) {
      const x = a[col] ?? "", y = b[col] ?? "";
      if (x < y) return dir === "desc" ? 1 : -1;
      if (x > y) return dir === "desc" ? -1 : 1;
    }
    return 0;
  });
  const total = result.length;
  const offset = Number(url.searchParams.get("offset") || 0);
  const limit = url.searchParams.get("limit");
  if (limit !== null) result = result.slice(offset, offset + Number(limit));
  return { rows: result, total, offset };
}
