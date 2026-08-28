import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Field, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { convertLeadToBooking } from "@/lib/actions/records";
import { redirect } from "next/navigation";

export default async function NewBookingPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = tenantWhere(session);
  const leads = await prisma.lead.findMany({
    where: { ...tenant, status: { in: ["interested", "follow_up", "contacted", "new_lead"] }, ...(session.role === "agent" ? { agentId: session.agentId } : {}) },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const packages = await prisma.package.findMany({ where: tenant });
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Buat Booking" subtitle="Pilih lead dan paket." />
      <form action={convertLeadToBooking} className="card space-y-4 p-6">
        <Field label="Lead">
          <Select name="leadId" required>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} · {l.phone}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Paket">
          <Select name="packageId" required>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <Input type="hidden" name="dummy" />
        <Button className="w-full" type="submit">
          Buat Booking + Invoice
        </Button>
      </form>
    </div>
  );
}
