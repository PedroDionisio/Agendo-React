import { describe, expect, it } from "vitest";
import { makeTask } from "../test/factories";
import { buildExport } from "./exportData";

const user = { id: "11111111-1111-1111-1111-111111111111", name: "Ana Silva", email: "ana@x.pt", bio: "Olá" };
const pessoal = { id: "tag-pessoal", name: "Pessoal", color: "verde", isSystem: true, isArchived: false };
const estudo = { id: "tag-estudo", name: "Estudo", color: "roxo", isSystem: false, isArchived: false };
const antiga = { id: "tag-antiga", name: "Antiga", color: "rosa", isSystem: false, isArchived: true };

describe("buildExport", () => {
  const tasks = [
    makeTask({ title: "Ler", tags: [pessoal, estudo], isPriority: true }),
    makeTask({ title: "Feita", isCompleted: true, completedAt: "2026-12-05T10:00:00Z", tags: [antiga] }),
  ];
  const data = buildExport(user, tasks, [pessoal, estudo, antiga]);

  it("tem o perfil e todas as tarefas", () => {
    expect(data.perfil).toEqual({ nome: "Ana Silva", email: "ana@x.pt", sobreMim: "Olá" });
    expect(data.tarefas.map((t) => t.titulo)).toEqual(["Ler", "Feita"]);
  });

  it("só exporta as áreas próprias, incluindo as arquivadas", () => {
    expect(data.areas).toEqual([
      { nome: "Estudo", cor: "roxo", arquivada: false },
      { nome: "Antiga", cor: "rosa", arquivada: true },
    ]);
  });

  it("cada tarefa leva os nomes das suas áreas", () => {
    expect(data.tarefas[0].areas).toEqual(["Pessoal", "Estudo"]);
  });

  it("não inclui ids internos", () => {
    const text = JSON.stringify(data);
    expect(text).not.toContain(user.id);
    expect(text).not.toContain("tag-estudo");
    expect(text).not.toContain(tasks[0].id);
  });
});
