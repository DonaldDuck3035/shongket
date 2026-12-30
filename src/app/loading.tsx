import { GuideRail } from "@/components/cf/primitives";

export default function Loading() {
  return (
    <GuideRail className="py-12">
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-sm bg-[var(--bg-300)]" />
        <div className="h-4 w-96 max-w-full rounded-sm bg-[var(--bg-300)]" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 pt-4">
          <div className="h-32 rounded-sm bg-[var(--bg-content)] border border-[var(--border-100)]" />
          <div className="h-32 rounded-sm bg-[var(--bg-content)] border border-[var(--border-100)]" />
          <div className="h-32 rounded-sm bg-[var(--bg-content)] border border-[var(--border-100)]" />
        </div>
      </div>
    </GuideRail>
  );
}
