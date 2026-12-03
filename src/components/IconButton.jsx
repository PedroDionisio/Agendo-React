function IconButton({ children, label, ...props }) {
  return (
    <button
      aria-label={label}
      title={label}
      className="rounded-md p-1.5 text-muted transition-colors hover:bg-line/60 hover:text-ink disabled:cursor-wait disabled:opacity-60"
      {...props}
    >
      {children}
    </button>
  );
}

export default IconButton;
