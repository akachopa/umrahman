import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatCompactRp } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PerformancePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const agents = await prisma.agent.findMany({
    where: { ...tenantWhere(session), status: "active" },
    include: { _count: { select: { leads: true, bookings: true } }, bookings: { select: { price: true } } },
  });
  const ranked = agents
    .map((a) => ({
      ...a,
      revenue: a.bookings.reduce((s, b) => s + b.price, 0),
      conv: a._count.leads ? (a._count.bookings / a._count.leads) * 100 : 0,
    }))
    .sort((a, b) => b._count.bookings - a._count.bookings);
  return (
    <div>
      <PageHeader title="Performa jaringan" subtitle="TOP AGENT — Agustus 2026" />
      <Card>
        <div className="space-y-3">
          {ranked.map((a, i) => (
            <div key={a.id} className="flex items-center gap-4 rounded-2xl bg-bg px-4 py-3">
              <span className="w-6 text-lg font-semibold text-accent">{i + 1}</span>
              <div className="flex-1">
                <p className="font-medium">{a.name}</p>
                <p className="text-xs text-muted">{a.city} · {a._count.leads} leads · conversion {a.conv.toFixed(0)}%</p>
              </div>
              <Badge tone="gold">{a.tier}</Badge>
              <div className="text-right">
                <p className="font-semibold">{a._count.bookings} jamaah</p>
                <p className="text-xs text-muted">{formatCompactRp(a.revenue)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
