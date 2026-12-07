import { getTags } from "../services/apiTags";
import { getTasks } from "../services/apiTasks";
import { APP_NAME } from "./appName";
import { todayISO } from "./dates";

export function buildExport(user, tasks, tags) {
  return {
    exportadoEm: new Date().toISOString(),
    perfil: { nome: user.name, email: user.email, sobreMim: user.bio },
    areas: tags
      .filter((tag) => !tag.isSystem)
      .map((tag) => ({
        nome: tag.name,
        cor: tag.color,
        arquivada: tag.isArchived,
      })),
    tarefas: tasks.map((task) => ({
      titulo: task.title,
      descricao: task.description,
      inicio: task.startDate,
      fim: task.endDate,
      concluida: task.isCompleted,
      concluidaEm: task.completedAt,
      prioritaria: task.isPriority,
      areas: task.tags.map((tag) => tag.name),
      criadaEm: task.createdAt,
    })),
  };
}

export async function exportData(user) {
  const [tasks, tags] = await Promise.all([getTasks(), getTags()]);
  const json = JSON.stringify(buildExport(user, tasks, tags), null, 2);
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" }),
  );

  const link = document.createElement("a");
  link.href = url;
  link.download = `${APP_NAME.toLowerCase()}-${todayISO()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
