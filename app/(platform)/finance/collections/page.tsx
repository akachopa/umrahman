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
        rows={rows}
        columns={[
          { key: "agent", header: "Agen", render: (r) => r.agent.name },
          { key: "amount", header: "Nominal", align: "right", render: (r) => formatRp(r.amount) },
          { key: "collectedAt", header: "Tanggal", render: (r) => formatDate(r.collectedAt) },
          { key: "status", header: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          { key: "notes", header: "Catatan" },
        ]}
      />
    </div>
  );
}
