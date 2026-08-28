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
        rows={rows}
        viewHref={(r) => `/finance/invoices/${r.id}`}
        filters={[{ key: "status", label: "Status", options: INVOICE_STATUS.map((s) => ({ value: s.key, label: s.label })) }]}
        columns={[
          { key: "invoiceNo", header: "Invoice", render: (r) => <span className="font-medium">{r.invoiceNo}</span> },
          { key: "customer", header: "Jamaah", render: (r) => r.booking.jamaah.fullName },
          { key: "package", header: "Paket", render: (r) => r.booking.package.name },
          { key: "agent", header: "Agen", render: (r) => r.booking.agent?.name ?? "—" },
          { key: "total", header: "Total", align: "right", render: (r) => formatRp(r.total) },
          { key: "paidAmount", header: "Dibayar", align: "right", render: (r) => formatRp(r.paidAmount) },
          { key: "dueDate", header: "Jatuh tempo", render: (r) => formatDate(r.dueDate) },
          { key: "status", header: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
        ]}
      />
    </div>
  );
}
