import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function GuideRail({
  children,
  className,
  showBottomBorder = true,
  showTopNodes = true,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  showBottomBorder?: boolean;
  showTopNodes?: boolean;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative w-full border-t border-dashed border-[var(--border-100)]",
        showBottomBorder && "border-b border-dashed border-[var(--border-100)]"
      )}
    >
      <div
        className={cn(
          "relative mx-auto max-w-[1280px] border-x border-dashed border-[var(--border-100)] px-4 sm:px-6 lg:px-8",
          className
        )}
      >
        {showTopNodes ? (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-[4.5px] -top-[4.5px] h-2 w-2 rounded-[1px] border border-[var(--border-200)] bg-[var(--bg-100)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-[4.5px] -top-[4.5px] h-2 w-2 rounded-[1px] border border-[var(--border-200)] bg-[var(--bg-100)]"
            />
          </>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function DotMatrixBand({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("h-10 w-full cf-dots-subtle opacity-45 border-t border-dashed border-[var(--border-100)]", className)}
    />
  );
}

type ButtonVariant = "primary" | "inverted" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-100)] text-[var(--light-foreground)] hover:bg-[var(--accent-200)] border border-transparent",
  inverted:
    "bg-[#fffbf5] text-[#262626] hover:bg-[#f0e3de] border border-transparent",
  secondary:
    "bg-transparent text-[var(--fg-100)] border border-[var(--border-100)] backdrop-blur-md hover:border-[var(--accent-100)] hover:text-[var(--accent-100)] hover:bg-[#ff70380d]",
  ghost:
    "bg-transparent text-[var(--fg-300)] border border-transparent hover:text-[var(--fg-100)] hover:bg-[var(--bg-300)]",
  danger:
    "bg-[var(--status-red)] text-white border border-transparent hover:opacity-90",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-[42px] px-5 text-sm",
  lg: "h-[50px] px-6 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-150 ease-out active:scale-[0.98] active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-150 ease-out active:scale-[0.98] active:translate-y-[1px]",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
    >
      {children}
    </Link>
  );
}

export function StatusBadge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "up" | "down" | "amber" | "blue" | "accent" | "neutral";
  children: React.ReactNode;
  className?: string;
}) {
  const styles: Record<string, string> = {
    up: "border-[var(--delta-up)]/35 bg-[var(--delta-up)]/10 text-[var(--delta-up)]",
    down: "border-[var(--delta-down)]/35 bg-[var(--delta-down)]/10 text-[var(--delta-down)]",
    amber: "border-[var(--status-amber)]/35 bg-[var(--status-amber)]/10 text-[var(--status-amber)]",
    blue: "border-[var(--status-blue)]/35 bg-[var(--status-blue)]/10 text-[var(--status-blue)]",
    accent: "border-[var(--accent-100)]/40 bg-[var(--accent-100)]/12 text-[var(--accent-100)]",
    neutral: "border-[var(--border-100)] bg-[var(--bg-300)] text-[var(--fg-300)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] tabular-nums",
        styles[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function ShongketLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="24" height="24" rx="4" fill="#ff5e1f" />
        <path
          d="M7 18.5L11.5 14L15 16.5L21 9.5"
          stroke="#fffbf5"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="9.5" r="2" fill="#fffbf5" />
      </svg>
      <span className="flex items-baseline gap-1.5">
        <span className="text-[16px] font-semibold tracking-[-0.03em] text-[var(--fg-200)]">
          Shongket
        </span>
        <span className="text-[12px] font-medium text-[var(--fg-300)] hidden sm:inline">
          সংকেত
        </span>
      </span>
    </span>
  );
}

export function PillTabs<T extends string>({
  options,
  value,
  onChange,
  compact = false,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center rounded-full border border-[var(--border-100)] bg-[var(--bg-100)] p-1",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-full font-medium tracking-[-0.01em] transition-all duration-150 cursor-pointer",
              compact ? "h-8 px-3 text-xs" : "h-9 px-4 text-sm",
              active
                ? "bg-[var(--accent-100)] text-[var(--light-foreground)]"
                : "text-[var(--fg-300)] hover:text-[var(--fg-100)]"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
