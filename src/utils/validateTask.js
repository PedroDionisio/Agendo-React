export function validateTask({ title, startDate, endDate, tagIds }) {
  if (!title.trim()) return "Escreve um título para a tarefa.";
  if (!startDate || !endDate) return "Escolhe a data de início e de fim.";
  if (endDate < startDate) return "A data de fim não pode ser antes do início.";
  if (tagIds.length === 0) return "Escolhe pelo menos uma área.";
  return "";
}
