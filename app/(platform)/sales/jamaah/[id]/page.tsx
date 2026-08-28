import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { notFound, redirect } from "next/navigation";

export default async function JamaahDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const row = await prisma.jamaah.findFirst({
    where: { id, ...tenantWhere(session) },
    include: { agent: true, branch: true, bookings: { include: { package: true, invoices: true } } },
  });
  if (!row) notFound();
  return (
    <div>
      <PageHeader title={row.fullName} subtitle={row.phone ?? ""} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold">Identitas</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-xs text-muted">NIK</p><p>{row.nik ?? "—"}</p></div>
            <div><p className="text-xs text-muted">Paspor</p><p>{row.passport ?? "—"}</p></div>
            <div><p className="text-xs text-muted">Lahir</p><p>{row.birthPlace} {formatDate(row.birthDate)}</p></div>
            <div><p className="text-xs text-muted">Gender</p><p>{row.gender ?? "—"}</p></div>
            <div className="col-span-2"><p className="text-xs text-muted">Alamat</p><p>{row.address ?? "—"}</p></div>
            <div><p className="text-xs text-muted">Darurat</p><p>{row.emergencyName}</p></div>
            <div><p className="text-xs text-muted">HP darurat</p><p>{row.emergencyPhone}</p></div>
          </dl>
        </Card>
        <Card>
          <p className="text-sm font-semibold">Booking</p>
          {row.bookings.map((b) => (
            <div key={b.id} className="mt-3 rounded-xl bg-bg p-3 text-sm">
              <p className="font-medium">{b.bookingCode}</p>
              <p className="text-muted">{b.package.name}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
