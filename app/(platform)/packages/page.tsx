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
            <Link href="/packages/baru">
              <Button>Paket baru</Button>
            </Link>
          ) : null
        }
      />
      <DataTable
        onDelete={session.role === "agent" ? undefined : deletePackage}
        filters={[{ key: "status", label: "Status", options: PACKAGE_STATUS.map((s) => ({ value: s.key, label: s.label })) }]}
        columns={[
          { key: "code", header: "Kode" },
          { key: "name", header: "Paket" },
          { key: "departureDate", header: "Berangkat" },
          { key: "price", header: "Harga", align: "right" },
          { key: "quota", header: "Seat" },
          { key: "status", header: "Status" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/packages/${r.id}`,
          filter: { status: r.status },
          search: `${r.code} ${r.name}`,
          cells: {
            code: r.code,
            name: <span className="font-medium">{r.name}</span>,
            departureDate: formatDate(r.departureDate),
            price: formatRp(r.price),
            quota: `${r.bookedSeats}/${r.quota}`,
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
          },
        }))}
      />
    </div>
  );
}
