import { TerminalShell } from "@/components/terminal/terminal-shell";

export const metadata = {
  title: "Terminal Workspace",
};

export default function TerminalLayout({ children }: { children: React.ReactNode }) {
  return <TerminalShell>{children}</TerminalShell>;
}
