import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Field, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { updateTravelProfile } from "@/lib/actions/records";
import { formatDateTime } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = session.tenantId
    ? await prisma.tenant.findUnique({ where: { id: session.tenantId } })
    : null;
  const logs = session.tenantId
    ? await prisma.auditLog.findMany({
        where: tenantWhere(session),
        include: { user: true },
        orderBy: { createdAt: "desc" },
        take: 12,
      })
    : [];
  const targets = session.tenantId
    ? await prisma.salesTarget.findMany({ where: tenantWhere(session) })
    : [];
  return (
    <div>
      <PageHeader title="Pengaturan" subtitle="Profil travel, branding, dan audit trail." />
      {tenant ? (
        <form action={updateTravelProfile} className="card mb-6 grid gap-4 p-6 md:grid-cols-2">
          <Field label="Nama travel"><Input name="name" defaultValue={tenant.name} /></Field>
          <Field label="Nama legal"><Input name="legalName" defaultValue={tenant.legalName ?? ""} /></Field>
          <Field label="Nomor izin"><Input name="licenseNumber" defaultValue={tenant.licenseNumber ?? ""} /></Field>
          <Field label="Telepon"><Input name="phone" defaultValue={tenant.phone ?? ""} /></Field>
          <Field label="Email"><Input name="email" defaultValue={tenant.email ?? ""} /></Field>
          <Field label="Website"><Input name="website" defaultValue={tenant.website ?? ""} /></Field>
          <Field label="WhatsApp"><Input name="whatsapp" defaultValue={tenant.whatsapp ?? ""} /></Field>
          <Field label="Instagram"><Input name="instagram" defaultValue={tenant.instagram ?? ""} /></Field>
          <Field label="Bank"><Input name="bankName" defaultValue={tenant.bankName ?? ""} /></Field>
          <Field label="No. rekening"><Input name="bankAccount" defaultValue={tenant.bankAccount ?? ""} /></Field>
          <Field label="Atas nama"><Input name="bankHolder" defaultValue={tenant.bankHolder ?? ""} /></Field>
          <Field label="Alamat"><Input name="address" defaultValue={tenant.address ?? ""} /></Field>
          <Field label="Primary color"><Input name="primaryColor" defaultValue={tenant.primaryColor} /></Field>
          <Field label="Accent gold"><Input name="secondaryColor" defaultValue={tenant.secondaryColor} /></Field>
          <div className="md:col-span-2">
            <Button type="submit">Simpan profil</Button>
          </div>
        </form>
      ) : (
        <Card className="mb-6">Akun platform tidak terikat tenant.</Card>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="mb-3 text-sm font-semibold">Sales target</p>
          {targets.map((t) => (
            <div key={t.id} className="mb-3">
              <p className="text-xs text-muted">{t.scope} · {t.period}</p>
              <p className="text-sm">Revenue target · progress di dashboard</p>
              <div className="mt-2 h-2 rounded-full bg-line">
                <div className="h-2 w-[70%] rounded-full bg-primary" />
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <p className="mb-3 text-sm font-semibold">Audit trail</p>
          {logs.map((l) => (
            <div key={l.id} className="mb-3 text-sm">
              <p className="font-medium">{l.detail}</p>
              <p className="text-xs text-muted">{l.user?.name} · {formatDateTime(l.createdAt)}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
