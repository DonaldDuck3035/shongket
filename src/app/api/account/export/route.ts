import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import {
  listAlertRulesRls,
  listInvoicesRls,
  listNotificationsRls,
  listPortfolioLotsRls,
} from "@/lib/db";

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const [portfolioLots, alertRules, notifications, invoices] = await Promise.all([
    listPortfolioLotsRls(ctx.rls),
    listAlertRulesRls(ctx.rls),
    listNotificationsRls(ctx.rls),
    listInvoicesRls(ctx.rls),
  ]);

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    user: ctx.user,
    organization: ctx.org,
    portfolioLots,
    alertRules,
    notifications,
    invoices,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="shongket-export-${ctx.user.id}.json"`,
    },
  });
}
