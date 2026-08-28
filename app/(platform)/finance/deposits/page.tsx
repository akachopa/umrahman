import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { formatDate, formatRp } from "@/lib/format";
import { createDeposit, verifyDeposit } from "@/lib/actions/records";
import { VerifyButton } from "@/components/ui/verify-button";
import { Button } from "@/components/ui/button";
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
  const canVerify = ["finance", "owner", "admin"].includes(session.role);
  return (
    <div>
      <PageHeader title="Setoran agen" subtitle="Deposit request dan verifikasi finance." />
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DataTable
            columns={[
              { key: "agent", header: "Agen" },
              { key: "amount", header: "Nominal", align: "right" },
              { key: "bank", header: "Bank" },
              { key: "depositedAt", header: "Tanggal" },
              { key: "status", header: "Status" },
            ]}
            rows={rows.map((r) => ({
              id: r.id,
              search: r.agent.name,
              cells: {
                agent: r.agent.name,
                amount: formatRp(r.amount),
                bank: r.bank ?? "—",
                depositedAt: formatDate(r.depositedAt),
                status:
                  r.status === "pending" && canVerify ? (
                    <VerifyButton action={verifyDeposit.bind(null, r.id)} />
                  ) : (
                    <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                  ),
              },
            }))}
          />
        </div>
        <Card>
          <p className="mb-3 text-sm font-semibold">Ajukan setoran</p>
          <form action={createDeposit} className="space-y-3">
            {session.role !== "agent" ? (
              <Field label="Agen">
                <Select name="agentId">
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <Field label="Nominal">
              <Input name="amount" type="number" required />
            </Field>
            <Field label="Bank">
              <Input name="bank" defaultValue="BSI" />
            </Field>
            <Field label="Catatan">
              <Textarea name="notes" rows={2} />
            </Field>
            <Button className="w-full" type="submit">
              Kirim request
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
