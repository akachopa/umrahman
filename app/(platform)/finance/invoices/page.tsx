import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { invoiceScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate, formatRp } from "@/lib/format";
import { INVOICE_STATUS } from "@/lib/constants";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.invoice.findMany({
    where: invoiceScope(session),
    include: { booking: { include: { jamaah: true, agent: true, package: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageHeader title="Invoice" subtitle="Setiap pembayaran terhubung ke invoice." />
      <DataTable
        filters={[{ key: "status", label: "Status", options: INVOICE_STATUS.map((s) => ({ value: s.key, label: s.label })) }]}
        columns={[
          { key: "invoiceNo", header: "Invoice" },
          { key: "customer", header: "Jamaah" },
          { key: "package", header: "Paket" },
          { key: "agent", header: "Agen" },
          { key: "total", header: "Total", align: "right" },
          { key: "paidAmount", header: "Dibayar", align: "right" },
          { key: "dueDate", header: "Jatuh tempo" },
          { key: "status", header: "Status" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/finance/invoices/${r.id}`,
          filter: { status: r.status },
          search: `${r.invoiceNo} ${r.booking.jamaah.fullName}`,
          cells: {
            invoiceNo: <span className="font-medium">{r.invoiceNo}</span>,
            customer: r.booking.jamaah.fullName,
            package: r.booking.package.name,
            agent: r.booking.agent?.name ?? "—",
            total: formatRp(r.total),
            paidAmount: formatRp(r.paidAmount),
            dueDate: formatDate(r.dueDate),
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
          },
        }))}
      />
    </div>
  );
}
