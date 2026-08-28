import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { KpiCard } from "@/components/ui/kpi-card";
import { formatCompactRp } from "@/lib/format";
import { notFound, redirect } from "next/navigation";

export default async function BranchDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const branch = await prisma.branch.findFirst({
    where: { id, ...tenantWhere(session) },
    include: { manager: true, agents: true },
  });
  if (!branch) notFound();
  const [leads, bookings, revenue] = await Promise.all([
    prisma.lead.count({ where: { branchId: branch.id } }),
    prisma.booking.count({ where: { branchId: branch.id } }),
    prisma.booking.aggregate({ _sum: { price: true }, where: { branchId: branch.id } }),
  ]);
  return (
    <div>
      <PageHeader title={branch.name} subtitle={`${branch.code} · ${branch.city}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Agen" value={String(branch.agents.length)} />
        <KpiCard label="Leads" value={String(leads)} />
        <KpiCard label="Booking" value={String(bookings)} />
        <KpiCard label="Revenue" value={formatCompactRp(revenue._sum.price ?? 0)} />
      </div>
      <Card className="mt-4">
        <p className="text-sm font-semibold">Agen cabang</p>
        <div className="mt-3 divide-y divide-line">
          {branch.agents.map((a) => (
            <div key={a.id} className="flex justify-between py-2 text-sm">
              <span>{a.name}</span>
              <span className="text-muted">{a.tier}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
