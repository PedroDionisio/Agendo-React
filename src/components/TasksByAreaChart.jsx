import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { tagColor } from "../utils/tagColors";

function TasksByAreaChart({ data }) {
  const coloredData = data.map((item) => ({
    ...item,
    fill: tagColor(item.color).solid,
  }));
  const summary = data.map((item) => `${item.name}: ${item.value}`).join(", ");

  return (
    <figure className="rounded-xl border border-line bg-surface p-4">
      <figcaption className="mb-3">
        <span className="block font-semibold">Tarefas por área</span>
        <span className="sr-only">{summary}</span>
      </figcaption>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">
          Ainda não há tarefas com área.
        </p>
      ) : (
        <div aria-hidden="true">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart accessibilityLayer={false}>
              <Pie
                data={coloredData}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                rootTabIndex={-1}
              />
              <Tooltip />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </figure>
  );
}

export default TasksByAreaChart;
