import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leadScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { PIPELINE } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { deleteLead } from "@/lib/actions/records";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.lead.findMany({
    where: leadScope(session),
    include: { agent: true, branch: true, package: true, source: true },
    orderBy: { createdAt: "desc" },
  });
  const label = (k: string) => PIPELINE.find((p) => p.key === k)?.label ?? k;

  return (
    <div>
      <PageHeader
        title="Leads"
        subtitle="Pipeline calon jamaah dari seluruh jaringan."
        actions={
          <Link href="/sales/leads/baru">
            <Button>Tambah Lead</Button>
          </Link>
        }
      />
      <DataTable
        searchPlaceholder="Cari nama, HP, kota…"
        emptyTitle="Belum ada lead"
        emptyHint="Mulai bangun pipeline dengan menambahkan lead pertama."
        emptyActionHref="/sales/leads/baru"
        emptyActionLabel="Tambah Lead"
        filters={[
          { key: "status", label: "Status", options: PIPELINE.map((p) => ({ value: p.key, label: p.label })) },
        ]}
        onDelete={deleteLead}
        columns={[
          { key: "name", header: "Nama" },
          { key: "phone", header: "HP" },
          { key: "city", header: "Kota" },
          { key: "agent", header: "Agen" },
          { key: "package", header: "Minat" },
          { key: "source", header: "Sumber" },
          { key: "status", header: "Status" },
          { key: "createdAt", header: "Masuk" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/sales/leads/${r.id}`,
          filter: { status: r.status },
          search: `${r.name} ${r.phone} ${r.city ?? ""} ${r.agent?.name ?? ""}`,
          cells: {
            name: <span className="font-medium">{r.name}</span>,
            phone: r.phone,
            city: r.city ?? "—",
            agent: r.agent?.name ?? "—",
            package: r.package?.name ?? "—",
            source: r.source?.name ?? "—",
            status: <Badge tone={statusTone(r.status)}>{label(r.status)}</Badge>,
            createdAt: formatDate(r.createdAt),
          },
        }))}
      />
    </div>
  );
}
