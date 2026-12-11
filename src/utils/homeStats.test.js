import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { makeTask } from "../test/factories";
import {
  getCreatedVsCompleted,
  getStats,
  getTasksByArea,
  getUpcomingTasks,
} from "./homeStats";

const today = "2026-12-07";
const pessoal = { id: "p", name: "Pessoal", color: "verde", isArchived: false };
const trabalho = {
  id: "t",
  name: "Trabalho",
  color: "azul",
  isArchived: false,
};
const antiga = { id: "a", name: "Antiga", color: "rosa", isArchived: true };

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${today}T12:00:00`));
});

afterAll(() => {
  vi.useRealTimers();
});

describe("getStats", () => {
  const tasks = [
    makeTask({ startDate: today, endDate: today }),
    makeTask({ startDate: "2026-12-01", endDate: "2026-12-03" }),
    makeTask({
      startDate: "2026-12-01",
      endDate: "2026-12-03",
      isCompleted: true,
    }),
    makeTask({
      startDate: "2026-12-20",
      endDate: "2026-12-20",
      isPriority: true,
    }),
    makeTask({
      startDate: today,
      endDate: today,
      isPriority: true,
      isCompleted: true,
    }),
  ];

  it("conta pendentes, atrasadas, de hoje e prioritárias, sem contar concluídas", () => {
    expect(getStats(tasks, today)).toEqual({
      pending: 3,
      overdue: 1,
      today: 1,
      priority: 1,
    });
  });
});

describe("getUpcomingTasks", () => {
  it("só inclui pendentes dos próximos dias, por ordem, sem as de hoje", () => {
    const tasks = [
      makeTask({ title: "Hoje", startDate: today }),
      makeTask({ title: "Depois", startDate: "2026-12-10" }),
      makeTask({ title: "Amanhã", startDate: "2026-12-08" }),
      makeTask({ title: "Longe", startDate: "2026-12-20" }),
      makeTask({ title: "Feita", startDate: "2026-12-09", isCompleted: true }),
    ];
    expect(getUpcomingTasks(tasks, today, 7).map((t) => t.title)).toEqual([
      "Amanhã",
      "Depois",
    ]);
  });
});

describe("getTasksByArea", () => {
  it("uma tarefa com duas áreas conta nas duas", () => {
    const tasks = [
      makeTask({ tags: [pessoal, trabalho] }),
      makeTask({ tags: [pessoal] }),
    ];
    expect(getTasksByArea(tasks)).toEqual([
      { name: "Pessoal", color: "verde", value: 2 },
      { name: "Trabalho", color: "azul", value: 1 },
    ]);
  });

  it("as áreas arquivadas não aparecem no gráfico", () => {
    expect(
      getTasksByArea([makeTask({ tags: [antiga, pessoal] })]).map(
        (a) => a.name,
      ),
    ).toEqual(["Pessoal"]);
  });
});

describe("getCreatedVsCompleted", () => {
  it("tem sempre 14 dias, terminando hoje, mesmo sem tarefas", () => {
    const days = getCreatedVsCompleted([], today);
    expect(days).toHaveLength(14);
    expect(days.at(-1).label).toBe("07/12");
    expect(days[0].label).toBe("24/11");
    expect(days.every((d) => d.criadas === 0 && d.concluidas === 0)).toBe(true);
  });

  it("conta criadas e concluídas no dia certo", () => {
    const tasks = [
      makeTask({ createdAt: "2026-12-07T09:00:00", completedAt: null }),
      makeTask({
        createdAt: "2026-12-05T09:00:00",
        completedAt: "2026-12-07T18:00:00",
      }),
      makeTask({ createdAt: "2026-10-01T09:00:00" }),
    ];
    const days = getCreatedVsCompleted(tasks, today);
    expect(days.at(-1)).toMatchObject({ criadas: 1, concluidas: 1 });
    expect(days.find((d) => d.label === "05/12").criadas).toBe(1);
  });
});
