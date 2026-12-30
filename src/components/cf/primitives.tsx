import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function GuideRail({
  children,
  className,
  showBottomBorder = true,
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
        "relative w-full",
        showBottomBorder && "border-b border-[var(--border-100)]"
      )}
    >
      <div
        className={cn(
          "relative mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8",
          className
        )}
      >
        {children}
      </div>
    </section>
  );
}

type ButtonVariant = "primary" | "inverted" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-100)] text-[var(--light-foreground)] hover:bg-[#1e53e5] border border-transparent",
  inverted:
    "bg-[var(--fg-200)] text-[var(--bg-100)] hover:opacity-90 border border-transparent",
  secondary:
    "bg-[var(--bg-content)] text-[var(--fg-100)] border border-[var(--border-100)] hover:border-[var(--accent-200)] hover:text-[var(--fg-200)] hover:bg-[var(--bg-300)]",
  ghost:
    "bg-transparent text-[var(--fg-300)] border border-transparent hover:text-[var(--fg-200)] hover:bg-[var(--bg-300)]",
  danger:
    "bg-[var(--status-red)] text-white border border-transparent hover:opacity-90",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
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
        "inline-flex items-center justify-center gap-2 rounded-md font-medium tracking-[-0.01em] transition-colors duration-150 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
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
        "inline-flex items-center justify-center gap-2 rounded-md font-medium tracking-[-0.01em] transition-colors duration-150 active:scale-[0.99]",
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
    up: "border-[#089981]/30 bg-[#089981]/12 text-[var(--delta-up)]",
    down: "border-[#f23645]/30 bg-[#f23645]/12 text-[var(--delta-down)]",
    amber: "border-[#f59e0b]/30 bg-[#f59e0b]/12 text-[var(--status-amber)]",
    blue: "border-[#5b9cf6]/30 bg-[#2962ff]/12 text-[var(--status-blue)]",
    accent: "border-[#2962ff]/35 bg-[#2962ff]/14 text-[var(--accent-200)]",
    neutral: "border-[var(--border-100)] bg-[var(--bg-300)] text-[var(--fg-300)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.03em] tabular-nums",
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
        <rect x="2" y="2" width="24" height="24" rx="6" fill="#2962ff" />
        <path
          d="M7 18.5L11.5 14L15 16.5L21 9.5"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="9.5" r="2.2" fill="#089981" stroke="#ffffff" strokeWidth="1" />
      </svg>
      <span className="flex items-baseline gap-1.5">
        <span className="text-[15px] font-semibold tracking-[-0.025em] text-[var(--fg-200)]">
          Shongket
        </span>
        <span className="text-[11px] font-medium text-[var(--fg-300)] hidden sm:inline">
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
        "inline-flex flex-wrap items-center gap-0.5 rounded-md border border-[var(--border-100)] bg-[var(--bg-200)] p-1",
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
              "rounded-[5px] font-medium tracking-[-0.01em] transition-colors duration-150 cursor-pointer",
              compact ? "h-7 px-2.5 text-xs" : "h-8 px-3.5 text-xs",
              active
                ? "bg-[var(--accent-100)] text-[var(--light-foreground)]"
                : "text-[var(--fg-300)] hover:text-[var(--fg-200)] hover:bg-[var(--bg-300)]"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
