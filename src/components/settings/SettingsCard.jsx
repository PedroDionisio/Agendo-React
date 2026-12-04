function SettingsCard({ title, description, tone, children }) {
  const isDanger = tone === "danger";

  return (
    <section
      className={`rounded-xl border bg-surface p-5 sm:p-6 ${isDanger ? "border-danger/40" : "border-line"}`}
    >
      <h3
        className={`text-base font-semibold ${isDanger ? "text-danger" : ""}`}
      >
        {title}
      </h3>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default SettingsCard;
