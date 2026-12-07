import { describe, expect, it } from "vitest";
import { archiveCutoff, completedRange, groupByMonth, isArchived } from "./archive";
import { makeTask } from "../test/factories";

const now = new Date(2026, 11, 7, 12, 0);
const ago = (ms) => new Date(now.getTime() - ms).toISOString();
const DAY = 24 * 60 * 60 * 1000;

describe("archiveCutoff e isArchived", () => {
  it("o corte fica 30 dias antes de agora", () => {
    expect(now.getTime() - archiveCutoff(now).getTime()).toBe(30 * DAY);
  });

  it("concluída há 29 dias e 23 horas ainda está na lista principal", () => {
    expect(isArchived(makeTask({ isCompleted: true, completedAt: ago(30 * DAY - 60 * 60 * 1000) }), now)).toBe(false);
  });

  it("concluída há 30 dias e 1 minuto já está no arquivo", () => {
    expect(isArchived(makeTask({ isCompleted: true, completedAt: ago(30 * DAY + 60 * 1000) }), now)).toBe(true);
  });

  it("uma tarefa por fazer nunca vai para o arquivo, por mais antiga que seja", () => {
    expect(isArchived(makeTask({ isCompleted: false, createdAt: "2020-01-01T00:00:00Z" }), now)).toBe(false);
  });
});

describe("completedRange (filtros do arquivo)", () => {
  it("um dia vai da meia-noite à meia-noite seguinte", () => {
    const { from, to } = completedRange({ day: "2026-03-29" });
    expect(from).toEqual(new Date(2026, 2, 29));
    expect(to).toEqual(new Date(2026, 2, 30));
  });

  it("dezembro termina a 1 de janeiro do ano seguinte", () => {
    const { from, to } = completedRange({ year: "2026", month: "12" });
    expect(from).toEqual(new Date(2026, 11, 1));
    expect(to).toEqual(new Date(2027, 0, 1));
  });

  it("um ano inteiro", () => {
    expect(completedRange({ year: "2025" })).toEqual({ from: new Date(2025, 0, 1), to: new Date(2026, 0, 1) });
  });

  it("o dia tem prioridade sobre o ano e o mês", () => {
    expect(completedRange({ year: "2025", month: "1", day: "2026-05-10" }).from).toEqual(new Date(2026, 4, 10));
  });

  it("sem filtros não há intervalo", () => {
    expect(completedRange({})).toEqual({});
  });
});

describe("groupByMonth", () => {
  it("agrupa por mês, pela ordem em que chegam", () => {
    const tasks = [
      makeTask({ title: "A", completedAt: "2026-11-20T10:00:00" }),
      makeTask({ title: "B", completedAt: "2026-11-02T10:00:00" }),
      makeTask({ title: "C", completedAt: "2026-10-15T10:00:00" }),
    ];
    expect(groupByMonth(tasks).map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ["novembro de 2026", ["A", "B"]],
      ["outubro de 2026", ["C"]],
    ]);
  });
});
