const SHORT_ID_LENGTH = 8;
const MAX_SLUG_LENGTH = 50;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, "");
}

export function taskSlug(task) {
  const shortId = task.id.slice(0, SHORT_ID_LENGTH);
  const title = slugify(task.title);
  return title ? `${title}-${shortId}` : `tarefa-${shortId}`;
}

export function taskPath(task) {
  return `/tarefas/${taskSlug(task)}`;
}

export function findTaskBySlug(tasks, slug) {
  if (UUID_PATTERN.test(slug)) return tasks.find((task) => task.id === slug);

  const shortId = slug.slice(slug.lastIndexOf("-") + 1);
  if (shortId.length !== SHORT_ID_LENGTH) return undefined;

  const matches = tasks.filter((task) => task.id.startsWith(shortId));
  return matches.find((task) => taskSlug(task) === slug) ?? matches[0];
}

export function shortIdFromSlug(slug) {
  const shortId = UUID_PATTERN.test(slug)
    ? slug.slice(0, SHORT_ID_LENGTH)
    : slug.slice(slug.lastIndexOf("-") + 1);
  return /^[0-9a-f]{8}$/i.test(shortId) ? shortId.toLowerCase() : null;
}
