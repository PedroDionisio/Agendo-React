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
import { CHART_DAYS } from "../utils/homeStats";

const COLORS = { criadas: "#2747e6", concluidas: "#16a34a" };

function CreatedCompletedChart({ data }) {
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
            data={data}
            accessibilityLayer={false}
            margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e6e5e1" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#6b6963" }}
              interval="preserveStartEnd"
              minTickGap={16}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#6b6963" }}
            />
            <Tooltip />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 12 }}
              itemSorter={(item) => (item.dataKey === "criadas" ? 0 : 1)}
            />
            <Area
              type="monotone"
              dataKey="criadas"
              name="Criadas"
              stroke={COLORS.criadas}
              fill={COLORS.criadas}
              fillOpacity={0.12}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="concluidas"
              name="Concluídas"
              stroke={COLORS.concluidas}
              fill={COLORS.concluidas}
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
