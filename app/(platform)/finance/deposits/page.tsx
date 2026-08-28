import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { formatDate, formatRp } from "@/lib/format";
import { createDeposit, verifyDeposit } from "@/lib/actions/records";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DepositsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = tenantWhere(session);
  const rows = await prisma.agentDeposit.findMany({
    where: { ...tenant, ...(session.role === "agent" ? { agentId: session.agentId ?? "__none__" } : {}) },
    include: { agent: true },
    orderBy: { createdAt: "desc" },
  });
  const agents = await prisma.agent.findMany({ where: { ...tenant, status: "active" } });
  return (
    <div>
      <PageHeader title="Setoran agen" subtitle="Deposit request dan verifikasi finance." />
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-0 overflow-hidden">
          <div className="p-5">
            <DataTable
              rows={rows}
              columns={[
                { key: "agent", header: "Agen", render: (r) => r.agent.name },
                { key: "amount", header: "Nominal", align: "right", render: (r) => formatRp(r.amount) },
                { key: "bank", header: "Bank" },
                { key: "depositedAt", header: "Tanggal", render: (r) => formatDate(r.depositedAt) },
                {
                  key: "status",
                  header: "Status",
                  render: (r) =>
                    r.status === "pending" && ["finance", "owner", "admin"].includes(session.role) ? (
                      <form action={async () => { "use server"; await verifyDeposit(r.id); }}>
                        <Button size="sm" variant="gold">Verifikasi</Button>
                      </form>
                    ) : (
                      <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                    ),
                },
              ]}
            />
          </div>
        </Card>
        <Card>
          <p className="mb-3 text-sm font-semibold">Ajukan setoran</p>
          <form action={createDeposit} className="space-y-3">
            {session.role !== "agent" ? (
              <Field label="Agen">
                <Select name="agentId">
                  {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </Select>
              </Field>
            ) : null}
            <Field label="Nominal"><Input name="amount" type="number" required /></Field>
            <Field label="Bank"><Input name="bank" defaultValue="BSI" /></Field>
            <Field label="Catatan"><Textarea name="notes" rows={2} /></Field>
            <Button className="w-full" type="submit">Kirim request</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
