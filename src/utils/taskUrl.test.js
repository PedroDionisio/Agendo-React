import { describe, expect, it } from "vitest";
import { findTaskBySlug, taskPath, taskSlug } from "./taskUrl";

const id = "a1b2c3d4-0000-4000-8000-000000000001";
const task = (title, taskId = id) => ({ id: taskId, title });

describe("taskSlug", () => {
  it("um título simples dá um endereço limpo com o id curto", () => {
    expect(taskSlug(task("Comprar pão"))).toBe("comprar-pao-a1b2c3d4");
  });

  it("tira acentos, emojis e símbolos", () => {
    expect(taskSlug(task("Reunião às 15h 🚀 (urgente!!)"))).toBe("reuniao-as-15h-urgente-a1b2c3d4");
  });

  it("um título só com símbolos usa 'tarefa'", () => {
    expect(taskSlug(task("!!! ???"))).toBe("tarefa-a1b2c3d4");
  });

  it("um título muito comprido é cortado e não deixa hífen no fim", () => {
    const slug = taskSlug(task("palavra ".repeat(40)));
    expect(slug.length).toBeLessThanOrEqual(50 + 9);
    expect(slug).not.toMatch(/--/);
  });

  it("o caminho completo começa por /tarefas/", () => {
    expect(taskPath(task("Ler"))).toBe("/tarefas/ler-a1b2c3d4");
  });
});

describe("findTaskBySlug", () => {
  const first = task("Ginásio", "aaaa1111-0000-4000-8000-000000000001");
  const second = task("Ginásio", "bbbb2222-0000-4000-8000-000000000002");
  const tasks = [first, second];

  it("duas tarefas com o mesmo título têm endereços diferentes", () => {
    expect(taskSlug(first)).not.toBe(taskSlug(second));
    expect(findTaskBySlug(tasks, taskSlug(second))).toBe(second);
  });

  it("um endereço antigo continua a funcionar depois de mudar o título", () => {
    expect(findTaskBySlug(tasks, "nome-antigo-aaaa1111")).toBe(first);
  });

  it("aceita o id completo", () => {
    expect(findTaskBySlug(tasks, second.id)).toBe(second);
  });

  it("um endereço inventado não encontra nada", () => {
    expect(findTaskBySlug(tasks, "nao-existe")).toBeUndefined();
    expect(findTaskBySlug(tasks, "ginasio-zzzz9999")).toBeUndefined();
  });
});

describe("shortIdFromSlug", async () => {
  const { shortIdFromSlug } = await import("./taskUrl");

  it("tira o id curto do fim do endereço", () => {
    expect(shortIdFromSlug("comprar-pao-a1b2c3d4")).toBe("a1b2c3d4");
  });

  it("aceita o id completo", () => {
    expect(shortIdFromSlug("a1b2c3d4-0000-4000-8000-000000000001")).toBe("a1b2c3d4");
  });

  it("recusa o que não é um id (evita pedidos inúteis à base de dados)", () => {
    expect(shortIdFromSlug("qualquer-coisa")).toBeNull();
    expect(shortIdFromSlug("tarefa-zzzzzzzz")).toBeNull();
  });
});
