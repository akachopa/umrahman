import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate, formatRp } from "@/lib/format";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const booking = await prisma.booking.findFirst({
    where: { id, ...tenantWhere(session) },
    include: { jamaah: true, package: true, agent: true, branch: true, invoices: true, lead: true },
  });
  if (!booking) notFound();
  return (
    <div>
      <PageHeader
        title={booking.bookingCode}
        subtitle={booking.jamaah.fullName}
        actions={<Badge tone={statusTone(booking.paymentStatus)}>{booking.paymentStatus}</Badge>}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">Paket</p>
          <p className="font-medium">{booking.package.name}</p>
          <p className="mt-2 text-2xl font-semibold">{formatRp(booking.price - booking.discount)}</p>
          <p className="text-xs text-muted">Komisi agen {formatRp(booking.commission)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Agen / Cabang</p>
          <p className="font-medium">{booking.agent?.name ?? "—"}</p>
          <p className="text-sm text-muted">{booking.branch?.name}</p>
          <p className="mt-3 text-xs text-muted">Tanggal booking</p>
          <p>{formatDate(booking.bookingDate)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Jamaah</p>
          <p className="font-medium">{booking.jamaah.fullName}</p>
          <p className="text-sm text-muted">{booking.jamaah.phone}</p>
          <Link href={`/sales/jamaah/${booking.jamaahId}`} className="mt-3 inline-block text-sm text-primary">
            Profil jamaah
          </Link>
        </Card>
      </div>
      <Card className="mt-4">
        <p className="mb-3 text-sm font-semibold">Invoice</p>
        {booking.invoices.map((inv) => (
          <div key={inv.id} className="flex items-center justify-between rounded-xl bg-bg p-4">
            <div>
              <p className="font-medium">{inv.invoiceNo}</p>
              <p className="text-xs text-muted">
                {formatRp(inv.paidAmount)} / {formatRp(inv.total)}
              </p>
            </div>
            <Link href={`/finance/invoices/${inv.id}`}>
              <Button size="sm">Buka invoice</Button>
            </Link>
          </div>
        ))}
      </Card>
    </div>
  );
}
