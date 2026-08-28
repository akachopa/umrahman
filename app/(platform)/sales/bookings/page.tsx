import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bookingScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate, formatRp } from "@/lib/format";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.booking.findMany({
    where: bookingScope(session),
    include: { jamaah: true, package: true, agent: true, branch: true },
    orderBy: { bookingDate: "desc" },
  });
  return (
    <div>
      <PageHeader
        title="Bookings"
        subtitle="Konversi lead menjadi kursi keberangkatan."
        actions={
          <Link href="/sales/leads">
            <Button variant="outline">Dari lead</Button>
          </Link>
        }
      />
      <DataTable
        rows={rows}
        emptyTitle="Belum ada booking"
        emptyHint="Konversi lead yang tertarik menjadi booking."
        emptyActionHref="/sales/leads"
        emptyActionLabel="Buka Leads"
        viewHref={(r) => `/sales/bookings/${r.id}`}
        filters={[
          {
            key: "paymentStatus",
            label: "Pembayaran",
            options: [
              { value: "unpaid", label: "Belum bayar" },
              { value: "partial", label: "Cicilan" },
              { value: "paid", label: "Lunas" },
            ],
          },
        ]}
        columns={[
          { key: "bookingCode", header: "Booking ID", render: (r) => <span className="font-medium">{r.bookingCode}</span> },
          { key: "jamaah", header: "Jamaah", render: (r) => r.jamaah.fullName },
          { key: "package", header: "Paket", render: (r) => r.package.name },
          { key: "agent", header: "Agen", render: (r) => r.agent?.name ?? "—" },
          { key: "price", header: "Harga", align: "right", render: (r) => formatRp(r.price - r.discount) },
          {
            key: "paymentStatus",
            header: "Bayar",
            render: (r) => <Badge tone={statusTone(r.paymentStatus)}>{r.paymentStatus}</Badge>,
          },
          { key: "bookingDate", header: "Tanggal", render: (r) => formatDate(r.bookingDate) },
        ]}
      />
    </div>
  );
}
