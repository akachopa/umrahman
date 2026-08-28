import { getSession } from "@/lib/auth";
import { getDashboard } from "@/lib/dashboard";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Funnel, RevenueChart } from "@/components/charts/dashboard-charts";
import { formatCompactRp } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const data = await getDashboard(session);
  const byCity = await prisma.lead.groupBy({
    by: ["city"],
    _count: true,
    where: tenantWhere(session),
  });
  return (
    <div>
      <PageHeader title="Analytics" subtitle="Sales · Network · Geographic · Marketing · Finance" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="mb-3 text-sm font-semibold">Revenue</p>
          <RevenueChart data={data.daily} />
        </Card>
        <Card>
          <p className="mb-3 text-sm font-semibold">Funnel</p>
          <Funnel items={data.funnel} />
        </Card>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <p className="mb-3 text-sm font-semibold">Leads by kota</p>
          {byCity.filter((c) => c.city).slice(0, 8).map((c) => (
            <div key={c.city} className="flex justify-between py-1 text-sm">
              <span>{c.city}</span>
              <span className="text-muted">{c._count}</span>
            </div>
          ))}
        </Card>
        <Card>
          <p className="mb-3 text-sm font-semibold">North star</p>
          <p className="text-sm text-muted">Revenue ≈ Agen aktif × Leads × Conversion × AOV</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-bg p-3"><p className="text-xs text-muted">Agen</p><p className="text-xl font-semibold">{data.kpis.agents}</p></div>
            <div className="rounded-xl bg-bg p-3"><p className="text-xs text-muted">Leads</p><p className="text-xl font-semibold">{data.kpis.leads}</p></div>
            <div className="rounded-xl bg-bg p-3"><p className="text-xs text-muted">Conv.</p><p className="text-xl font-semibold">{data.kpis.conversion.toFixed(1)}%</p></div>
            <div className="rounded-xl bg-bg p-3"><p className="text-xs text-muted">Revenue</p><p className="text-xl font-semibold">{formatCompactRp(data.kpis.revenue)}</p></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
