import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { createCampaign } from "@/lib/actions/records";
import { formatDate } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = tenantWhere(session);
  const campaigns = await prisma.campaign.findMany({ where: tenant, include: { package: true } });
  const packages = await prisma.package.findMany({ where: tenant });
  return (
    <div>
      <PageHeader title="Campaign" subtitle="Track lead, booking, dan revenue per kampanye." />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {campaigns.map((c) => (
            <Card key={c.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-muted">{c.package?.name} · {formatDate(c.startAt)} – {formatDate(c.endAt)}</p>
                </div>
                <Badge tone="success">{c.status}</Badge>
              </div>
              <p className="mt-3 text-sm text-muted">{c.description}</p>
            </Card>
          ))}
        </div>
        <Card>
          <p className="mb-3 text-sm font-semibold">Campaign baru</p>
          <form action={createCampaign} className="space-y-3">
            <Field label="Nama"><Input name="name" required /></Field>
            <Field label="Paket">
              <Select name="packageId">
                <option value="">Umum</option>
                {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
            <Field label="Mulai"><Input name="startAt" type="date" /></Field>
            <Field label="Selesai"><Input name="endAt" type="date" /></Field>
            <Field label="Deskripsi"><Textarea name="description" /></Field>
            <Button className="w-full" type="submit">Buat</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
