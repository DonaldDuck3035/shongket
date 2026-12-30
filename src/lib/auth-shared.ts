import type { UserRole } from "@/lib/types";

export function roleLabel(role: UserRole): string {
  const map: Record<UserRole, string> = {
    free: "Free Starter",
    pro_bdt: "Pro (BDT)",
    nrb_usd: "NRB (USD)",
    institutional_b2b: "Institutional",
    admin: "Admin",
  };
  return map[role] ?? role;
}
