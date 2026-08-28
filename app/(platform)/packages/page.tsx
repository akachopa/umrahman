import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatRp } from "@/lib/format";
import { deletePackage } from "@/lib/actions/records";
import { PACKAGE_STATUS } from "@/lib/constants";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.package.findMany({ where: tenantWhere(session), orderBy: { departureDate: "asc" } });
  return (
    <div>
      <PageHeader
        title="Paket umrah"
        subtitle="Katalog resmi yang bisa dibagikan agen."
        actions={
          session.role !== "agent" ? (
            <Link href="/packages/baru"><Button>Paket baru</Button></Link>
          ) : null
        }
      />
      <DataTable
        rows={rows}
        viewHref={(r) => `/packages/${r.id}`}
        onDelete={session.role === "agent" ? undefined : deletePackage}
        filters={[{ key: "status", label: "Status", options: PACKAGE_STATUS.map((s) => ({ value: s.key, label: s.label })) }]}
        columns={[
          { key: "code", header: "Kode" },
          { key: "name", header: "Paket", render: (r) => <span className="font-medium">{r.name}</span> },
          { key: "departureDate", header: "Berangkat", render: (r) => formatDate(r.departureDate) },
          { key: "price", header: "Harga", align: "right", render: (r) => formatRp(r.price) },
          { key: "quota", header: "Seat", render: (r) => `${r.bookedSeats}/${r.quota}` },
          { key: "status", header: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
        ]}
      />
    </div>
  );
}
