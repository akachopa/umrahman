import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRp } from "@/lib/format";
import { verifyPayment } from "@/lib/actions/records";
import { PAYMENT_METHODS } from "@/lib/constants";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.payment.findMany({
    where: tenantWhere(session),
    include: { invoice: { include: { booking: { include: { jamaah: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageHeader title="Payments" subtitle="Verifikasi transfer, VA, QRIS, dan cash." />
      <DataTable
        rows={rows}
        viewHref={(r) => `/finance/invoices/${r.invoiceId}`}
        columns={[
          { key: "invoice", header: "Invoice", render: (r) => r.invoice.invoiceNo },
          { key: "jamaah", header: "Jamaah", render: (r) => r.invoice.booking.jamaah.fullName },
          { key: "amount", header: "Nominal", align: "right", render: (r) => formatRp(r.amount) },
          { key: "method", header: "Metode", render: (r) => PAYMENT_METHODS.find((m) => m.key === r.method)?.label ?? r.method },
          { key: "paidAt", header: "Waktu", render: (r) => formatDateTime(r.paidAt) },
          {
            key: "status",
            header: "Status",
            render: (r) =>
              r.status === "pending" && (session.role === "finance" || session.role === "owner" || session.role === "admin") ? (
                <form action={async () => { "use server"; await verifyPayment(r.id); }}>
                  <Button size="sm" variant="gold">Verifikasi</Button>
                </form>
              ) : (
                <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              ),
          },
        ]}
      />
    </div>
  );
}
