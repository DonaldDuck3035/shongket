export default function TerminalLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-56 rounded-sm bg-[var(--bg-300)]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)]" />
        <div className="h-24 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)]" />
        <div className="h-24 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)]" />
      </div>
      <div className="h-64 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)]" />
    </div>
  );
}
