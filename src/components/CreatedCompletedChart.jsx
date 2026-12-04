import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDarkMode } from "../contexts/DarkModeContext";
import { CHART_DAYS } from "../utils/homeStats";
import { cssColor } from "../utils/themeColors";

function CreatedCompletedChart({ data }) {
  const { isDarkMode } = useDarkMode();
  const colors = {
    criadas: cssColor("--color-accent"),
    concluidas: cssColor("--color-success"),
    grid: cssColor("--color-line"),
    text: cssColor("--color-muted"),
    ink: cssColor("--color-ink"),
    surface: cssColor("--color-surface"),
  };
  const totalCreated = data.reduce((sum, day) => sum + day.criadas, 0);
  const totalCompleted = data.reduce((sum, day) => sum + day.concluidas, 0);

  return (
    <figure className="rounded-xl border border-line bg-surface p-4">
      <figcaption className="mb-3">
        <span className="block font-semibold">Criadas vs concluídas</span>
        <span className="block text-xs text-muted">
          Últimos {CHART_DAYS} dias · {totalCreated} criadas · {totalCompleted}{" "}
          concluídas
        </span>
      </figcaption>

      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart
            key={String(isDarkMode)}
            data={data}
            accessibilityLayer={false}
            margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: colors.text }}
              interval="preserveStartEnd"
              minTickGap={16}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: colors.text }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.surface,
                borderColor: colors.grid,
                color: colors.ink,
              }}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => (
                <span style={{ color: colors.ink }}>{value}</span>
              )}
              itemSorter={(item) => (item.dataKey === "criadas" ? 0 : 1)}
            />
            <Area
              type="monotone"
              dataKey="criadas"
              name="Criadas"
              stroke={colors.criadas}
              fill={colors.criadas}
              fillOpacity={0.12}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="concluidas"
              name="Concluídas"
              stroke={colors.concluidas}
              fill={colors.concluidas}
              fillOpacity={0.12}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export default CreatedCompletedChart;
