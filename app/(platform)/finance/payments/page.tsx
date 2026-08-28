import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDateTime, formatRp } from "@/lib/format";
import { verifyPayment } from "@/lib/actions/records";
import { PAYMENT_METHODS } from "@/lib/constants";
import { VerifyButton } from "@/components/ui/verify-button";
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
  const canVerify = ["finance", "owner", "admin"].includes(session.role);
  return (
    <div>
      <PageHeader title="Payments" subtitle="Verifikasi transfer, VA, QRIS, dan cash." />
      <DataTable
        columns={[
          { key: "invoice", header: "Invoice" },
          { key: "jamaah", header: "Jamaah" },
          { key: "amount", header: "Nominal", align: "right" },
          { key: "method", header: "Metode" },
          { key: "paidAt", header: "Waktu" },
          { key: "status", header: "Status" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/finance/invoices/${r.invoiceId}`,
          search: `${r.invoice.invoiceNo} ${r.invoice.booking.jamaah.fullName}`,
          cells: {
            invoice: r.invoice.invoiceNo,
            jamaah: r.invoice.booking.jamaah.fullName,
            amount: formatRp(r.amount),
            method: PAYMENT_METHODS.find((m) => m.key === r.method)?.label ?? r.method,
            paidAt: formatDateTime(r.paidAt),
            status:
              r.status === "pending" && canVerify ? (
                <VerifyButton action={verifyPayment.bind(null, r.id)} />
              ) : (
                <Badge tone={statusTone(r.status)}>{r.status}</Badge>
              ),
          },
        }))}
      />
    </div>
  );
}
