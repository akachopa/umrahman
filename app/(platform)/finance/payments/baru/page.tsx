import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { invoiceScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Field, Select, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { recordPayment } from "@/lib/actions/records";
import { PAYMENT_METHODS } from "@/lib/constants";
import { redirect } from "next/navigation";

export default async function NewPaymentPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const invoices = await prisma.invoice.findMany({
    where: { ...invoiceScope(session), status: { not: "paid" } },
    include: { booking: { include: { jamaah: true } } },
    take: 50,
  });
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Terima pembayaran" subtitle="Maksimal 3–4 langkah." />
      <form action={recordPayment} className="card space-y-4 p-6">
        <Field label="Invoice">
          <Select name="invoiceId" required>
            {invoices.map((i) => (
              <option key={i.id} value={i.id}>
                {i.invoiceNo} · {i.booking.jamaah.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nominal"><Input name="amount" type="number" required /></Field>
        <Field label="Metode">
          <Select name="method" defaultValue={session.role === "agent" ? "cash_agent" : "bank_transfer"}>
            {PAYMENT_METHODS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </Select>
        </Field>
        <Button className="w-full" type="submit">Simpan</Button>
      </form>
    </div>
  );
}
