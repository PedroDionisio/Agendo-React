import { ANA, db } from "./db";

let counter = 0;
const nextId = () => `id-${++counter}`;

export function addTask(overrides = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const task = {
    id: nextId(),
    user_id: ANA,
    title: "Tarefa",
    description: "",
    is_completed: false,
    is_priority: false,
    start_date: today,
    end_date: today,
    created_at: new Date().toISOString(),
    completed_at: null,
    tagIds: ["tag-pessoal"],
    ...overrides,
  };
  db.tasks.push(task);
  return task;
}

export function addTag(overrides = {}) {
  const tag = {
    id: nextId(),
    user_id: ANA,
    name: "Área",
    color: "azul",
    archived_at: null,
    ...overrides,
  };
  db.tags.push(tag);
  return tag;
}

export function fillTasks(total, userId = ANA) {
  const mine = db.tasks.filter((t) => t.user_id === userId).length;
  for (let i = mine; i < total; i++) addTask({ user_id: userId, title: `Em série ${i}` });
}

export function makeTask(overrides = {}) {
  return {
    id: nextId(),
    title: "Tarefa",
    description: "",
    isCompleted: false,
    isPriority: false,
    startDate: "2026-12-10",
    endDate: "2026-12-10",
    tags: [],
    createdAt: "2026-12-01T10:00:00Z",
    completedAt: null,
    ...overrides,
  };
}
