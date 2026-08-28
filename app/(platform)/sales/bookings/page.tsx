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
        emptyTitle="Belum ada booking"
        emptyHint="Konversi lead yang tertarik menjadi booking."
        emptyActionHref="/sales/leads"
        emptyActionLabel="Buka Leads"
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
          { key: "bookingCode", header: "Booking ID" },
          { key: "jamaah", header: "Jamaah" },
          { key: "package", header: "Paket" },
          { key: "agent", header: "Agen" },
          { key: "price", header: "Harga", align: "right" },
          { key: "paymentStatus", header: "Bayar" },
          { key: "bookingDate", header: "Tanggal" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/sales/bookings/${r.id}`,
          filter: { paymentStatus: r.paymentStatus },
          search: `${r.bookingCode} ${r.jamaah.fullName} ${r.package.name}`,
          cells: {
            bookingCode: <span className="font-medium">{r.bookingCode}</span>,
            jamaah: r.jamaah.fullName,
            package: r.package.name,
            agent: r.agent?.name ?? "—",
            price: formatRp(r.price - r.discount),
            paymentStatus: <Badge tone={statusTone(r.paymentStatus)}>{r.paymentStatus}</Badge>,
            bookingDate: formatDate(r.bookingDate),
          },
        }))}
      />
    </div>
  );
}
