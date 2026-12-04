import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useDarkMode } from "../contexts/DarkModeContext";
import { tagColor } from "../utils/tagColors";
import { cssColor } from "../utils/themeColors";

function TasksByAreaChart({ data }) {
  const { isDarkMode } = useDarkMode();
  const coloredData = data.map((item) => ({
    ...item,
    fill: cssColor(tagColor(item.color).solidVar),
  }));
  const tooltipStyle = {
    backgroundColor: cssColor("--color-surface"),
    borderColor: cssColor("--color-line"),
    color: cssColor("--color-ink"),
  };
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
            <PieChart key={String(isDarkMode)} accessibilityLayer={false}>
              <Pie
                data={coloredData}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                rootTabIndex={-1}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: tooltipStyle.color }}
              />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: 12 }}
                formatter={(value) => (
                  <span style={{ color: tooltipStyle.color }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </figure>
  );
}

export default TasksByAreaChart;
