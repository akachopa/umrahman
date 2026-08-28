import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { formatDate, formatRp } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";
import { recordPayment } from "@/lib/actions/records";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function InvoiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const inv = await prisma.invoice.findFirst({
    where: { id, ...tenantWhere(session) },
    include: {
      items: { orderBy: { sort: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
      booking: { include: { jamaah: true, agent: true, package: true } },
    },
  });
  if (!inv) notFound();
  return (
    <div>
      <PageHeader
        title={inv.invoiceNo}
        subtitle={`${inv.booking.jamaah.fullName} · ${inv.booking.package.name}`}
        actions={<Badge tone={statusTone(inv.status)}>{inv.status}</Badge>}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-3xl font-semibold">{formatRp(inv.total)}</p>
          <p className="text-sm text-muted">Dibayar {formatRp(inv.paidAmount)} · jatuh tempo {formatDate(inv.dueDate)}</p>
          <div className="mt-6 space-y-2">
            {inv.items.map((it) => (
              <div key={it.id} className="flex items-center justify-between rounded-xl bg-bg px-4 py-3 text-sm">
                <span>{it.label}</span>
                <span className="font-medium">{formatRp(it.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold">Pembayaran</p>
            {inv.payments.map((p) => (
              <div key={p.id} className="mb-2 flex justify-between text-sm">
                <span>{p.method} · {formatDate(p.paidAt)}</span>
                <span>{formatRp(p.amount)} · {p.status}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="mb-3 text-sm font-semibold">Catat pembayaran</p>
          <form action={recordPayment} className="space-y-3">
            <input type="hidden" name="invoiceId" value={inv.id} />
            <Field label="Nominal">
              <Input name="amount" type="number" required defaultValue={Math.max(inv.total - inv.paidAmount, 0)} />
            </Field>
            <Field label="Metode">
              <Select name="method">
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.key} value={m.key}>{m.label}</option>
                ))}
              </Select>
            </Field>
            <Field label="Catatan"><Textarea name="notes" rows={2} /></Field>
            <Button className="w-full" type="submit">Simpan pembayaran</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
