import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { agentScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AGENT_STATUS, AGENT_TIERS } from "@/lib/constants";
import { deleteAgent } from "@/lib/actions/records";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.agent.findMany({
    where: agentScope(session),
    include: { branch: true, _count: { select: { leads: true, bookings: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <PageHeader
        title="Jaringan agen"
        subtitle="Agen, perwakilan, dan status onboarding."
        actions={
          session.role !== "agent" ? (
            <Link href="/network/agents/baru">
              <Button>Tambah agen</Button>
            </Link>
          ) : null
        }
      />
      <DataTable
        onDelete={session.role === "agent" ? undefined : deleteAgent}
        filters={[
          { key: "status", label: "Status", options: AGENT_STATUS.map((s) => ({ value: s.key, label: s.label })) },
          { key: "tier", label: "Tier", options: AGENT_TIERS.map((s) => ({ value: s.key, label: s.label })) },
        ]}
        columns={[
          { key: "agentCode", header: "ID" },
          { key: "name", header: "Agen" },
          { key: "branch", header: "Cabang" },
          { key: "city", header: "Kota" },
          { key: "tier", header: "Tier" },
          { key: "leads", header: "Leads" },
          { key: "jamaah", header: "Jamaah" },
          { key: "status", header: "Status" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/network/agents/${r.id}`,
          filter: { status: r.status, tier: r.tier },
          search: `${r.agentCode} ${r.name} ${r.city ?? ""} ${r.branch?.name ?? ""}`,
          cells: {
            agentCode: r.agentCode,
            name: <span className="font-medium">{r.name}</span>,
            branch: r.branch?.name ?? "Pusat",
            city: r.city ?? "—",
            tier: <Badge tone="gold">{r.tier}</Badge>,
            leads: r._count.leads,
            jamaah: r._count.bookings,
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
          },
        }))}
      />
    </div>
  );
}
