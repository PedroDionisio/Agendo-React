import { describe, expect, it } from "vitest";
import { makeTask } from "../test/factories";
import { sortTasks } from "./taskSort";

const titles = (tasks) => tasks.map((task) => task.title);

describe("sortTasks", () => {
  const tasks = [
    makeTask({ title: "Comprar pão", endDate: "2026-12-20" }),
    makeTask({ title: "Aula de inglês", endDate: "2026-12-08", isPriority: true }),
    makeTask({ title: "Área de estudo", endDate: "2026-12-15" }),
    makeTask({ title: "Banco", endDate: "2026-12-08" }),
    makeTask({ title: "Urgente", endDate: "2026-12-25", isPriority: true }),
  ];

  it("ordem de criação mantém a ordem original", () => {
    expect(titles(sortTasks(tasks, "criacao"))).toEqual(titles(tasks));
  });

  it("por prazo, do mais próximo para o mais distante", () => {
    expect(titles(sortTasks(tasks, "prazo"))).toEqual([
      "Aula de inglês",
      "Banco",
      "Área de estudo",
      "Comprar pão",
      "Urgente",
    ]);
  });

  it("por prioridade: as prioritárias primeiro e, dentro de cada grupo, por prazo", () => {
    expect(titles(sortTasks(tasks, "prioridade"))).toEqual([
      "Aula de inglês",
      "Urgente",
      "Banco",
      "Área de estudo",
      "Comprar pão",
    ]);
  });

  it("por título, com os acentos no sítio certo (Área antes de Aula)", () => {
    expect(titles(sortTasks(tasks, "titulo"))).toEqual([
      "Área de estudo",
      "Aula de inglês",
      "Banco",
      "Comprar pão",
      "Urgente",
    ]);
  });

  it("em empate de prazo, mantém a ordem de criação", () => {
    const sorted = titles(sortTasks(tasks, "prazo"));
    expect(sorted.indexOf("Aula de inglês")).toBeLessThan(sorted.indexOf("Banco"));
  });

  it("tarefas sem prazo vão para o fim", () => {
    const withoutDate = makeTask({ title: "Sem prazo", endDate: null });
    expect(titles(sortTasks([withoutDate, ...tasks], "prazo")).at(-1)).toBe("Sem prazo");
  });

  it("não altera a lista original", () => {
    const copy = [...tasks];
    sortTasks(tasks, "titulo");
    expect(tasks).toEqual(copy);
  });
});
