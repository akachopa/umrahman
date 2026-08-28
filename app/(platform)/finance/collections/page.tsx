import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate, formatRp } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.agentCollection.findMany({
    where: {
      ...tenantWhere(session),
      ...(session.role === "agent" ? { agentId: session.agentId ?? "__none__" } : {}),
    },
    include: { agent: true },
    orderBy: { collectedAt: "desc" },
  });
  return (
    <div>
      <PageHeader title="Koleksi tunai agen" subtitle="Uang jamaah yang diterima agen." />
      <DataTable
        columns={[
          { key: "agent", header: "Agen" },
          { key: "amount", header: "Nominal", align: "right" },
          { key: "collectedAt", header: "Tanggal" },
          { key: "status", header: "Status" },
          { key: "notes", header: "Catatan" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          search: r.agent.name,
          cells: {
            agent: r.agent.name,
            amount: formatRp(r.amount),
            collectedAt: formatDate(r.collectedAt),
            status: <Badge tone={statusTone(r.status)}>{r.status}</Badge>,
            notes: r.notes ?? "—",
          },
        }))}
      />
    </div>
  );
}
