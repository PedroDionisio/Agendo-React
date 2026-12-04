export const MAX_TITLE_LENGTH = 255;
export const MAX_DESCRIPTION_LENGTH = 5000;

export function validateTask({
  title,
  description = "",
  startDate,
  endDate,
  tagIds,
}) {
  if (!title.trim()) return "Escreve um título para a tarefa.";
  if (title.trim().length > MAX_TITLE_LENGTH)
    return `O título não pode ter mais de ${MAX_TITLE_LENGTH} caracteres.`;
  if (description.trim().length > MAX_DESCRIPTION_LENGTH)
    return `A descrição não pode ter mais de ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  if (!startDate || !endDate) return "Escolhe a data de início e de fim.";
  if (endDate < startDate) return "A data de fim não pode ser antes do início.";
  if (tagIds.length === 0) return "Escolhe pelo menos uma área.";
  return "";
}
