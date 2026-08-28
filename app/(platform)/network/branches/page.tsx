import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteBranch } from "@/lib/actions/records";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function BranchesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.branch.findMany({
    where: tenantWhere(session),
    include: { manager: true, _count: { select: { agents: true, leads: true, bookings: true } } },
  });
  return (
    <div>
      <PageHeader
        title="Cabang"
        subtitle="Jaringan kantor pusat dan cabang."
        actions={
          <Link href="/network/branches/baru">
            <Button>Tambah cabang</Button>
          </Link>
        }
      />
      <DataTable
        rows={rows}
        viewHref={(r) => `/network/branches/${r.id}`}
        onDelete={deleteBranch}
        columns={[
          { key: "code", header: "Kode" },
          { key: "name", header: "Nama", render: (r) => <span className="font-medium">{r.name}</span> },
          { key: "city", header: "Kota" },
          { key: "manager", header: "Manager", render: (r) => r.manager?.name ?? "—" },
          { key: "agents", header: "Agen", render: (r) => r._count.agents },
          { key: "leads", header: "Leads", render: (r) => r._count.leads },
          { key: "bookings", header: "Sales", render: (r) => r._count.bookings },
          { key: "status", header: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
        ]}
      />
    </div>
  );
}
