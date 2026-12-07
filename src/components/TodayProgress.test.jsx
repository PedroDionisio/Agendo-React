import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import TodayProgress from "./TodayProgress";
import { makeTask } from "../test/factories";

const today = "2026-12-07";
const on = (day, extra = {}) => makeTask({ startDate: day, endDate: day, ...extra });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 7, 10, 0));
});
afterEach(() => vi.useRealTimers());

describe("TodayProgress", () => {
  it("mostra o progresso só das tarefas de hoje", () => {
    render(
      <TodayProgress
        tasks={[
          on(today, { isCompleted: true }),
          on(today, { isCompleted: true }),
          on(today, { isCompleted: true }),
          on(today),
          on(today),
          on("2026-12-20"),
          on("2026-12-01", { isCompleted: true }),
        ]}
      />,
    );
    expect(screen.getByText("Hoje: 3 de 5 concluídas")).toBeInTheDocument();
    expect(screen.getByText("60%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progresso de hoje" })).toHaveAttribute("aria-valuenow", "60");
  });

  it("com muitas tarefas, os números continuam a ser só os de hoje", () => {
    const many = Array.from({ length: 900 }, () => on("2026-11-01", { isCompleted: true }));
    render(<TodayProgress tasks={[...many, on(today)]} />);
    expect(screen.getByText("Hoje: 0 de 1 concluídas")).toBeInTheDocument();
  });

  it("por baixo mostra o total por fazer e as atrasadas", () => {
    render(<TodayProgress tasks={[on(today), on("2026-12-05"), on("2026-12-06"), on("2026-12-30")]} />);
    expect(screen.getByText(/4 por fazer no total/)).toBeInTheDocument();
    expect(screen.getByText("2 atrasadas")).toBeInTheDocument();
  });

  it("uma só atrasada fica no singular, e sem atrasadas não aparece", () => {
    const { rerender } = render(<TodayProgress tasks={[on(today), on("2026-12-06")]} />);
    expect(screen.getByText("1 atrasada")).toBeInTheDocument();
    rerender(<TodayProgress tasks={[on(today)]} />);
    expect(screen.queryByText(/atrasad/)).not.toBeInTheDocument();
  });

  it("sem tarefas hoje mostra uma mensagem em vez da barra", () => {
    render(<TodayProgress tasks={[on("2026-12-20")]} />);
    expect(screen.getByText("Sem tarefas para hoje")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
