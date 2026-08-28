import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatRp } from "@/lib/format";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";

export default async function PackageDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const pkg = await prisma.package.findFirst({ where: { id, ...tenantWhere(session) } });
  if (!pkg) notFound();
  const share = `/packages/${pkg.id}`;
  return (
    <div>
      <PageHeader title={pkg.name} subtitle={pkg.code} actions={<Badge tone={statusTone(pkg.status)}>{pkg.status}</Badge>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden p-0">
          {pkg.image ? <img src={pkg.image} alt="" className="h-64 w-full object-cover" /> : null}
          <div className="p-5">
            <p className="text-3xl font-semibold">{formatRp(pkg.price)}</p>
            <p className="mt-2 text-sm text-muted">{pkg.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-muted">Berangkat</p><p>{formatDate(pkg.departureDate)}</p></div>
              <div><p className="text-xs text-muted">Durasi</p><p>{pkg.duration} hari</p></div>
              <div><p className="text-xs text-muted">Maskapai</p><p>{pkg.airline}</p></div>
              <div><p className="text-xs text-muted">Kota</p><p>{pkg.departureCity}</p></div>
              <div><p className="text-xs text-muted">Madinah</p><p>{pkg.hotelMadinah}</p></div>
              <div><p className="text-xs text-muted">Makkah</p><p>{pkg.hotelMakkah}</p></div>
              <div><p className="text-xs text-muted">Seat</p><p>{pkg.bookedSeats}/{pkg.quota}</p></div>
              <div><p className="text-xs text-muted">Komisi</p><p>{formatRp(pkg.commission)}</p></div>
            </dl>
          </div>
        </Card>
        <Card>
          <p className="text-sm font-semibold">Bagikan ke calon jamaah</p>
          <p className="mt-2 text-sm text-muted">Maksimal 2 klik dari dashboard agen.</p>
          <Link href={`/sales/leads/baru?packageId=${pkg.id}`} className="mt-4 block">
            <Button className="w-full">Daftarkan lead ke paket ini</Button>
          </Link>
          <p className="mt-4 text-xs text-muted break-all">{share}</p>
        </Card>
      </div>
    </div>
  );
}
