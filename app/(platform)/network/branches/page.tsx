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
        onDelete={deleteBranch}
        columns={[
          { key: "code", header: "Kode" },
          { key: "name", header: "Nama" },
          { key: "city", header: "Kota" },
          { key: "manager", header: "Manager" },
          { key: "agents", header: "Agen" },
          { key: "leads", header: "Leads" },
          { key: "bookings", header: "Sales" },
          { key: "status", header: "Status" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/network/branches/${r.id}`,
          filter: { status: r.status },
          search: `${r.code} ${r.name} ${r.city ?? ""}`,
          cells: {
            code: r.code,
            name: <span className="font-medium">{r.name}</span>,
            city: r.city ?? "—",
            manager: r.manager?.name ?? "—",
            agents: r._count.agents,
            leads: r._count.leads,
            bookings: r._count.bookings,
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
          },
        }))}
      />
    </div>
  );
}
