import { http, HttpResponse } from "msw";
import { db, PASSWORD, USERS } from "./db";
import { queryTasks } from "./postgrest";

const BASE = "http://supabase.test";
export const ACTIVE_LIMIT_MESSAGE =
  "Chegaste ao limite de 1000 tarefas ativas (por fazer ou concluídas nos últimos 30 dias). Apaga as que já não precisas para criar novas.";
export const TOTAL_LIMIT_MESSAGE =
  "Chegaste ao limite de 10 000 tarefas. Apaga tarefas do arquivo para criar novas.";
const VALID_COLORS = ["cinzento", "castanho", "laranja", "verde", "azul", "roxo", "rosa"];

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const emailOf = (userId) => Object.keys(USERS).find((email) => USERS[email].id === userId);
const noContent = () => new HttpResponse(null, { status: 204 });
const json = (body, status = 200) => HttpResponse.json(body, { status });

function session(email) {
  const { id, name } = USERS[email];
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const user = {
    id,
    email,
    aud: "authenticated",
    role: "authenticated",
    app_metadata: { provider: "email" },
    user_metadata: { name },
    created_at: "2026-10-27T10:00:00Z",
  };
  return {
    access_token: `${encode({ alg: "HS256" })}.${encode({ sub: id, email, exp })}.assinatura`,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    refresh_token: `refresh-${id}`,
    user,
  };
}

function userIdFrom(request) {
  const token = (request.headers.get("authorization") ?? "").replace("Bearer ", "");
  try {
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).sub;
  } catch {
    return null;
  }
}

function failOnce(key) {
  if (!db.failNext[key]) return null;
  delete db.failNext[key];
  return json({ message: "erro simulado" }, 500);
}

function profileOf(userId) {
  db.profiles[userId] ??= {
    id: userId,
    name: USERS[emailOf(userId)].name,
    bio: "",
    avatar_url: null,
    calendar_view: "mes",
    task_sort: "criacao",
    created_at: "2026-10-27T10:00:00Z",
  };
  return db.profiles[userId];
}

function visibleTags(userId) {
  return db.tags.filter((tag) => tag.user_id === null || tag.user_id === userId);
}

function withTags(task) {
  const { tagIds, ...row } = task;
  return {
    ...row,
    tags: db.tags
      .filter((tag) => tagIds.includes(tag.id))
      .map(({ id, name, color, archived_at }) => ({ id, name, color, archived_at })),
  };
}

const wantsSingle = (request) =>
  (request.headers.get("accept") ?? "").includes("vnd.pgrst.object");

export const handlers = [
  http.all(`${BASE}/*`, ({ request }) => {
    db.calls.push(`${request.method} ${new URL(request.url).pathname}`);
  }),

  http.post(`${BASE}/auth/v1/token`, async ({ request }) => {
    const { email, password } = await request.json();
    const expected = db.passwords[email] ?? PASSWORD;
    if (!USERS[email] || db.deletedUsers.includes(email) || password !== expected)
      return json({ error_code: "invalid_credentials", msg: "Invalid login credentials" }, 400);
    return json(session(email));
  }),

  http.post(`${BASE}/auth/v1/logout`, ({ request }) => {
    db.logoutScope = new URL(request.url).searchParams.get("scope") ?? "global";
    return noContent();
  }),

  http.put(`${BASE}/auth/v1/user`, async ({ request }) => {
    const email = emailOf(userIdFrom(request));
    const { password } = await request.json();
    if (password.length < 8)
      return json({ error_code: "weak_password", msg: "Password should be at least 8 characters." }, 422);
    if (password === (db.passwords[email] ?? PASSWORD))
      return json({ error_code: "same_password", msg: "New password should be different from the old password." }, 422);
    db.passwords[email] = password;
    return json(session(email).user);
  }),

  http.get(`${BASE}/auth/v1/user`, ({ request }) => json(session(emailOf(userIdFrom(request))).user)),

  http.all(`${BASE}/rest/v1/profiles`, async ({ request }) => {
    const profile = profileOf(userIdFrom(request));
    if (request.method === "PATCH") {
      const failure = failOnce("profiles");
      if (failure) return failure;
      Object.assign(profile, await request.json());
    }
    return json(wantsSingle(request) ? profile : [profile]);
  }),

  http.get(`${BASE}/rest/v1/tasks`, ({ request }) => {
    const failure = failOnce("getTasks");
    if (failure) return failure;
    const userId = userIdFrom(request);
    const mine = db.tasks.filter((task) => task.user_id === userId);
    const { rows, total, offset } = queryTasks(mine, new URL(request.url));
    const headers = {};
    if ((request.headers.get("prefer") ?? "").includes("count=exact"))
      headers["content-range"] = `${rows.length ? `${offset}-${offset + rows.length - 1}` : "*"}/${total}`;
    return HttpResponse.json(rows.map(withTags), { headers });
  }),

  http.patch(`${BASE}/rest/v1/tasks`, async ({ request }) => {
    const userId = userIdFrom(request);
    const id = new URL(request.url).searchParams.get("id")?.replace("eq.", "");
    const task = db.tasks.find((t) => t.id === id && t.user_id === userId);
    const changes = await request.json();
    if (task && "is_completed" in changes)
      task.completed_at = changes.is_completed ? new Date().toISOString() : null;
    if (task) Object.assign(task, changes);
    return noContent();
  }),

  http.delete(`${BASE}/rest/v1/tasks`, ({ request }) => {
    const userId = userIdFrom(request);
    const id = new URL(request.url).searchParams.get("id")?.replace("eq.", "");
    db.tasks = db.tasks.filter((t) => !(t.id === id && t.user_id === userId));
    return noContent();
  }),

  http.post(`${BASE}/rest/v1/rpc/create_task`, async ({ request }) => {
    const failure = failOnce("createTask");
    if (failure) return failure;
    const userId = userIdFrom(request);
    const body = await request.json();
    db.lastCreateTask = body;
    const mine = db.tasks.filter((t) => t.user_id === userId);
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const active = mine.filter((t) => !t.is_completed || (t.completed_at && t.completed_at >= cutoff));
    if (active.length >= 1000)
      return json({ code: "54000", message: ACTIVE_LIMIT_MESSAGE }, 400);
    if (mine.length >= 10000)
      return json({ code: "54000", message: TOTAL_LIMIT_MESSAGE }, 400);
    if (body.p_title.length > 255 || (body.p_description ?? "").length > 5000)
      return json({ code: "23514", message: "check" }, 400);
    const task = {
      id: crypto.randomUUID(),
      user_id: userId,
      title: body.p_title,
      description: body.p_description ?? "",
      is_completed: false,
      is_priority: Boolean(body.p_is_priority),
      start_date: body.p_start_date,
      end_date: body.p_end_date,
      created_at: new Date().toISOString(),
      completed_at: null,
      tagIds: body.p_tag_ids,
    };
    db.tasks.push(task);
    return json(task.id);
  }),

  http.get(`${BASE}/rest/v1/tags`, ({ request }) => {
    const tags = [...visibleTags(userIdFrom(request))].sort((a, b) => a.name.localeCompare(b.name));
    return json(tags);
  }),

  http.post(`${BASE}/rest/v1/tags`, async ({ request }) => {
    const userId = userIdFrom(request);
    const body = await request.json();
    const name = body.name.trim();
    if (visibleTags(userId).some((tag) => tag.name.toLowerCase() === name.toLowerCase()))
      return json({ code: "23505", message: "duplicate" }, 409);
    if (db.tags.filter((tag) => tag.user_id === userId).length >= 50)
      return json({ code: "54000", message: "Chegaste ao limite de 50 áreas." }, 400);
    if (body.color && !VALID_COLORS.includes(body.color))
      return json({ code: "23514", message: "check" }, 400);
    const tag = { id: crypto.randomUUID(), user_id: userId, name, color: body.color ?? "cinzento", archived_at: null };
    db.tags.push(tag);
    return json(wantsSingle(request) ? tag : [tag], 201);
  }),

  http.delete(`${BASE}/storage/v1/object/avatars`, async ({ request }) => {
    const failure = failOnce("storage");
    if (failure) return failure;
    const { prefixes } = await request.json();
    prefixes.forEach((path) => delete db.files[path]);
    return json(prefixes.map((name) => ({ name })));
  }),

  http.post(`${BASE}/rest/v1/rpc/delete_account`, ({ request }) => {
    const userId = userIdFrom(request);
    if (db.files[`${userId}/avatar`])
      return json({ message: "Remove primeiro a foto de perfil." }, 400);
    db.deletedUsers.push(emailOf(userId));
    db.tasks = db.tasks.filter((t) => t.user_id !== userId);
    db.tags = db.tags.filter((tag) => tag.user_id !== userId);
    delete db.profiles[userId];
    return noContent();
  }),
];
