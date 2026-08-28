import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { formatRp } from "@/lib/format";
import { COMMISSION_STATUS } from "@/lib/constants";
import { settleCommission } from "@/lib/actions/records";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CommissionsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = tenantWhere(session);
  const rows = await prisma.commission.findMany({
    where: { ...tenant, ...(session.role === "agent" ? { agentId: session.agentId ?? "__none__" } : {}) },
    include: { agent: true, booking: true },
    orderBy: { createdAt: "desc" },
  });
  const wallet = rows.reduce(
    (acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + r.amount;
      return acc;
    },
    {} as Record<string, number>
  );
  const agents = await prisma.agent.findMany({ where: { ...tenant, status: "active" } });
  return (
    <div>
      <PageHeader title="Komisi" subtitle="Wallet dan settlement agen." />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">Available</p>
          <p className="mt-1 text-2xl font-semibold">{formatRp(wallet.available ?? 0)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Pending</p>
          <p className="mt-1 text-2xl font-semibold">{formatRp(wallet.pending ?? 0)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Paid</p>
          <p className="mt-1 text-2xl font-semibold">{formatRp(wallet.paid ?? 0)}</p>
        </Card>
      </div>
      {["finance", "owner", "admin"].includes(session.role) ? (
        <Card className="mb-6">
          <p className="mb-3 text-sm font-semibold">Payout</p>
          <form action={settleCommission} className="grid gap-3 md:grid-cols-4">
            <Select name="agentId">
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
            <Input name="period" defaultValue="2026-08" />
            <Input name="amount" type="number" placeholder="Nominal" required />
            <Button type="submit">Bayar komisi</Button>
          </form>
        </Card>
      ) : null}
      <DataTable
        filters={[{ key: "status", label: "Status", options: COMMISSION_STATUS.map((s) => ({ value: s.key, label: s.label })) }]}
        columns={[
          { key: "agent", header: "Agen" },
          { key: "booking", header: "Booking" },
          { key: "amount", header: "Nominal", align: "right" },
          { key: "status", header: "Status" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          filter: { status: r.status },
          search: `${r.agent.name} ${r.booking?.bookingCode ?? ""}`,
          cells: {
            agent: r.agent.name,
            booking: r.booking?.bookingCode ?? "—",
            amount: formatRp(r.amount),
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
          },
        }))}
      />
    </div>
  );
}
