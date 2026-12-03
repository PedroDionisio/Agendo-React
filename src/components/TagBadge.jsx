function TagBadge({ children }) {
  return (
    <span className="rounded-full bg-tag-soft px-2.5 py-0.5 font-medium text-tag">
      {children}
    </span>
  );
}

export default TagBadge;
