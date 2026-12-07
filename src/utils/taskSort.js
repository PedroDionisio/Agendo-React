export const SORT_OPTIONS = [
  { value: "criacao", label: "Ordem de criação" },
  { value: "prazo", label: "Por prazo" },
  { value: "prioridade", label: "Por prioridade" },
  { value: "titulo", label: "Por título" },
];

function compareDeadline(a, b) {
  return (a.endDate ?? "9999-12-31").localeCompare(b.endDate ?? "9999-12-31");
}

export function sortTasks(tasks, sortBy) {
  return [...tasks].sort((a, b) => {
    if (sortBy === "titulo") return a.title.localeCompare(b.title, "pt");
    if (sortBy === "prazo") return compareDeadline(a, b);
    if (sortBy === "prioridade")
      return (
        Number(b.isPriority) - Number(a.isPriority) || compareDeadline(a, b)
      );
    return 0;
  });
}
