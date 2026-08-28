import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge, statusTone } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { formatDate } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SuperPage() {
  const session = await getSession();
  if (!session || session.role !== "super_admin") redirect("/dashboard");
  const tenants = await prisma.tenant.findMany({
    include: { _count: { select: { users: true, agents: true, branches: true } } },
  });
  const users = await prisma.user.count();
  return (
    <div>
      <PageHeader title="Platform overview" subtitle="Kelola tenant, paket langganan, dan limit." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">Tenant</p>
          <p className="mt-1 text-3xl font-semibold">{tenants.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Users</p>
          <p className="mt-1 text-3xl font-semibold">{users}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Agen (semua tenant)</p>
          <p className="mt-1 text-3xl font-semibold">{tenants.reduce((s, t) => s + t._count.agents, 0)}</p>
        </Card>
      </div>
      <DataTable
        columns={[
          { key: "name", header: "Travel" },
          { key: "plan", header: "Paket" },
          { key: "status", header: "Status" },
          { key: "branches", header: "Cabang" },
          { key: "agents", header: "Agen" },
          { key: "createdAt", header: "Sejak" },
        ]}
        rows={tenants.map((r) => ({
          id: r.id,
          href: `/super/tenants/${r.id}`,
          search: r.name,
          cells: {
            name: <span className="font-medium">{r.name}</span>,
            plan: r.plan,
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
            branches: `${r._count.branches}/${r.maxBranches}`,
            agents: `${r._count.agents}/${r.maxAgents}`,
            createdAt: formatDate(r.createdAt),
          },
        }))}
      />
    </div>
  );
}
