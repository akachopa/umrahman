import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { PIPELINE } from "@/lib/constants";
import { formatDateTime, formatRp } from "@/lib/format";
import { addLeadActivity, addLeadTask, convertLeadToBooking, updateLeadStatus } from "@/lib/actions/records";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const lead = await prisma.lead.findFirst({
    where: { id, ...tenantWhere(session) },
    include: {
      agent: true,
      branch: true,
      package: true,
      source: true,
      activities: { orderBy: { createdAt: "desc" } },
      tasks: { orderBy: { dueAt: "asc" } },
      bookings: true,
    },
  });
  if (!lead) notFound();
  const packages = await prisma.package.findMany({ where: tenantWhere(session) });
  const label = (k: string) => PIPELINE.find((p) => p.key === k)?.label ?? k;

  return (
    <div>
      <PageHeader
        title={lead.name}
        subtitle={`${lead.phone} · ${lead.city ?? "—"}`}
        actions={<Badge tone={statusTone(lead.status)}>{label(lead.status)}</Badge>}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <p className="mb-3 text-sm font-semibold">Timeline</p>
            <div className="space-y-4">
              {lead.activities.map((a) => (
                <div key={a.id} className="flex gap-3">
                  <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <div>
                    <p className="text-sm font-medium">{a.title}</p>
                    {a.note ? <p className="text-sm text-muted">{a.note}</p> : null}
                    <p className="text-xs text-muted">
                      {formatDateTime(a.createdAt)} · {a.userName}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <p className="mb-3 text-sm font-semibold">Catat aktivitas</p>
            <form action={addLeadActivity} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="leadId" value={lead.id} />
              <Select name="type" defaultValue="whatsapp">
                <option value="whatsapp">WhatsApp</option>
                <option value="call">Telepon</option>
                <option value="meeting">Meeting</option>
                <option value="note">Catatan</option>
              </Select>
              <Input name="title" placeholder="Ringkasan" required />
              <div className="md:col-span-2">
                <Textarea name="note" placeholder="Detail percakapan" />
              </div>
              <Button type="submit">Simpan</Button>
            </form>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <p className="text-xs text-muted">Agen</p>
            <p className="font-medium">{lead.agent?.name ?? "—"}</p>
            <p className="mt-3 text-xs text-muted">Paket</p>
            <p className="font-medium">{lead.package?.name ?? "—"}</p>
            {lead.package ? <p className="text-sm text-muted">{formatRp(lead.package.price)}</p> : null}
            <p className="mt-3 text-xs text-muted">Sumber</p>
            <p className="font-medium">{lead.source?.name ?? "—"}</p>
            <form
              className="mt-4"
              action={async (fd) => {
                "use server";
                await updateLeadStatus(lead.id, String(fd.get("status")));
              }}
            >
              <Field label="Ubah tahap">
                <Select name="status" defaultValue={lead.status}>
                  {PIPELINE.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button type="submit" variant="outline" className="mt-3 w-full">
                Update pipeline
              </Button>
            </form>
          </Card>
          <Card>
            <p className="mb-3 text-sm font-semibold">Follow-up</p>
            {lead.tasks.map((t) => (
              <div key={t.id} className="mb-2 rounded-xl bg-bg p-3 text-sm">
                <p className="font-medium">{t.title}</p>
                <p className="text-xs text-muted">{formatDateTime(t.dueAt)}</p>
              </div>
            ))}
            <form action={addLeadTask} className="mt-3 space-y-2">
              <input type="hidden" name="leadId" value={lead.id} />
              <Input name="title" placeholder="Judul follow-up" required />
              <Input name="dueAt" type="datetime-local" required />
              <Input name="note" placeholder="Catatan" />
              <Button type="submit" variant="soft" className="w-full">
                Tambah reminder
              </Button>
            </form>
          </Card>
          {lead.bookings.length === 0 ? (
            <Card>
              <p className="mb-3 text-sm font-semibold">Konversi ke booking</p>
              <form action={convertLeadToBooking} className="space-y-3">
                <input type="hidden" name="leadId" value={lead.id} />
                <Select name="packageId" defaultValue={lead.packageId ?? ""}>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
                <Button type="submit" className="w-full">
                  Buat Booking
                </Button>
              </form>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
