import { prisma } from "@/lib/db";
import type { Session } from "@/lib/auth";
import { bookingScope, leadScope, tenantWhere } from "@/lib/scope";
import { pctChange } from "@/lib/format";

function monthRange(offset: number) {
  const now = new Date("2026-08-28T00:00:00.000Z");
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset + 1, 1));
  return { start, end };
}

export async function getDashboard(session: Session) {
  const tenant = tenantWhere(session);
  const leadsWhere = leadScope(session);
  const bookingsWhere = bookingScope(session);
  const { start: m0s, end: m0e } = monthRange(0);
  const { start: m1s, end: m1e } = monthRange(-1);

  const [
    leadsNow,
    leadsPrev,
    bookingsNow,
    bookingsPrev,
    jamaahNow,
    jamaahPrev,
    paidNow,
    paidPrev,
    agentsActive,
    agentsPrev,
    outstanding,
    overdueAgents,
    receivables,
    funnel,
    topAgents,
    branches,
    recentActivity,
    packages,
    followupStale,
  ] = await Promise.all([
    prisma.lead.count({ where: { ...leadsWhere, createdAt: { gte: m0s, lt: m0e } } }),
    prisma.lead.count({ where: { ...leadsWhere, createdAt: { gte: m1s, lt: m1e } } }),
    prisma.booking.count({ where: { ...bookingsWhere, bookingDate: { gte: m0s, lt: m0e } } }),
    prisma.booking.count({ where: { ...bookingsWhere, bookingDate: { gte: m1s, lt: m1e } } }),
    prisma.jamaah.count({ where: { tenantId: tenant.tenantId, createdAt: { gte: m0s, lt: m0e }, ...(session.role === "agent" ? { agentId: session.agentId } : session.role === "branch_manager" ? { branchId: session.branchId } : {}) } }),
    prisma.jamaah.count({ where: { tenantId: tenant.tenantId, createdAt: { gte: m1s, lt: m1e }, ...(session.role === "agent" ? { agentId: session.agentId } : session.role === "branch_manager" ? { branchId: session.branchId } : {}) } }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { tenantId: tenant.tenantId, status: "verified", paidAt: { gte: m0s, lt: m0e } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { tenantId: tenant.tenantId, status: "verified", paidAt: { gte: m1s, lt: m1e } },
    }),
    prisma.agent.count({ where: { tenantId: tenant.tenantId, status: "active" } }),
    prisma.agent.count({ where: { tenantId: tenant.tenantId, status: "active", joinedAt: { lt: m0s } } }),
    prisma.agentCollection.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { tenantId: tenant.tenantId, status: "received_by_agent" },
    }),
    prisma.agentCollection.groupBy({
      by: ["agentId"],
      where: {
        tenantId: tenant.tenantId,
        status: "received_by_agent",
        collectedAt: { lt: new Date(Date.now() - 3 * 864e5) },
      },
    }),
    prisma.invoice.aggregate({
      _sum: { total: true, paidAmount: true },
      where: { tenantId: tenant.tenantId, status: { in: ["unpaid", "partial", "overdue"] } },
    }),
    prisma.lead.groupBy({
      by: ["status"],
      _count: true,
      where: leadsWhere,
    }),
    prisma.booking.groupBy({
      by: ["agentId"],
      _sum: { price: true },
      _count: true,
      where: { ...bookingsWhere, agentId: { not: null } },
    }),
    prisma.branch.findMany({
      where: tenant,
      include: { _count: { select: { agents: true, leads: true, bookings: true } } },
    }),
    prisma.leadActivity.findMany({
      where: { tenantId: tenant.tenantId },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { lead: true },
    }),
    prisma.package.findMany({
      where: tenant,
      orderBy: { bookedSeats: "desc" },
      take: 5,
    }),
    prisma.lead.count({
      where: {
        ...leadsWhere,
        status: { in: ["new_lead", "contacted"] },
        lastContactAt: { lt: new Date(Date.now() - 48 * 3600 * 1000) },
      },
    }),
  ]);

  const agentIds = topAgents.map((a) => a.agentId).filter(Boolean) as string[];
  const agentRows = await prisma.agent.findMany({ where: { id: { in: agentIds } } });
  const agentMap = Object.fromEntries(agentRows.map((a) => [a.id, a]));

  const revenueNow = paidNow._sum.amount ?? 0;
  const revenuePrev = paidPrev._sum.amount ?? 0;
  const conversion = leadsNow ? (bookingsNow / leadsNow) * 100 : 0;

  const daily = await prisma.payment.findMany({
    where: { tenantId: tenant.tenantId, status: "verified", paidAt: { gte: new Date("2026-08-01") } },
    select: { amount: true, paidAt: true },
  });

  const byDay: Record<string, number> = {};
  for (let d = 1; d <= 28; d++) {
    const key = `2026-08-${String(d).padStart(2, "0")}`;
    byDay[key] = 0;
  }
  for (const p of daily) {
    if (!p.paidAt) continue;
    const key = p.paidAt.toISOString().slice(0, 10);
    if (byDay[key] !== undefined) byDay[key] += p.amount;
  }

  const commissionWallet =
    session.agentId
      ? await prisma.commission.groupBy({
          by: ["status"],
          _sum: { amount: true },
          where: { tenantId: tenant.tenantId, agentId: session.agentId },
        })
      : [];

  return {
    kpis: {
      revenue: revenueNow,
      revenueDelta: pctChange(revenueNow, revenuePrev),
      jamaah: jamaahNow,
      jamaahDelta: pctChange(jamaahNow, jamaahPrev),
      leads: leadsNow,
      leadsDelta: pctChange(leadsNow, leadsPrev),
      bookings: bookingsNow,
      conversion,
      agents: agentsActive,
      agentsDelta: agentsActive - agentsPrev,
      outstanding: outstanding._sum.amount ?? 0,
      outstandingAgents: outstanding._count,
      overdueAgents: overdueAgents.length,
      receivable: (receivables._sum.total ?? 0) - (receivables._sum.paidAmount ?? 0),
      followupStale,
    },
    funnel: funnel.map((f) => ({ status: f.status, count: f._count })),
    topAgents: topAgents
      .map((t) => ({
        agent: t.agentId ? agentMap[t.agentId] : null,
        revenue: t._sum.price ?? 0,
        jamaah: t._count,
      }))
      .filter((t) => t.agent)
      .sort((a, b) => b.jamaah - a.jamaah)
      .slice(0, 6),
    branches,
    recentActivity,
    packages,
    daily: Object.entries(byDay).map(([date, amount]) => ({ date, amount })),
    commissionWallet,
  };
}
