const MAX_DOTS = 4;

function TaskDots({ pending, completed }) {
  const total = pending + completed;
  const colors = [
    ...Array(pending).fill("bg-red-600"),
    ...Array(completed).fill("bg-green-600"),
  ];
  const visible = total > MAX_DOTS ? colors.slice(0, MAX_DOTS - 1) : colors;
  const hidden = total - visible.length;

  return (
    <span className="flex h-1.5 items-center gap-0.5">
      {visible.map((color, index) => (
        <span key={index} className={`h-1.5 w-1.5 rounded-full ${color}`} />
      ))}
      {hidden > 0 && (
        <span className="text-[10px] font-medium leading-none">+{hidden}</span>
      )}
    </span>
  );
}

export default TaskDots;
