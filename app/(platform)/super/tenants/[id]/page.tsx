import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { notFound, redirect } from "next/navigation";

export default async function TenantDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "super_admin") redirect("/login");
  const { id } = await params;
  const t = await prisma.tenant.findUnique({
    where: { id },
    include: { _count: { select: { users: true, agents: true, leads: true, bookings: true } } },
  });
  if (!t) notFound();
  return (
    <div>
      <PageHeader title={t.name} subtitle={`${t.plan} · ${t.status}`} />
      <div className="grid gap-3 md:grid-cols-4">
        <Card><p className="text-xs text-muted">Users</p><p className="text-2xl font-semibold">{t._count.users}</p></Card>
        <Card><p className="text-xs text-muted">Agen</p><p className="text-2xl font-semibold">{t._count.agents}</p></Card>
        <Card><p className="text-xs text-muted">Leads</p><p className="text-2xl font-semibold">{t._count.leads}</p></Card>
        <Card><p className="text-xs text-muted">Booking</p><p className="text-2xl font-semibold">{t._count.bookings}</p></Card>
      </div>
    </div>
  );
}
