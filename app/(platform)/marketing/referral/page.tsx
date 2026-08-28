import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { redirect } from "next/navigation";

export default async function ReferralPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.referralLink.findMany({
    where: tenantWhere(session),
    include: { agent: true, _count: { select: { visits: true } } },
  });
  return (
    <div>
      <PageHeader title="Referral" subtitle="Setiap klik tertaut ke agen pemilik tautan." />
      <DataTable
        columns={[
          { key: "code", header: "Kode" },
          { key: "agent", header: "Agen" },
          { key: "clicks", header: "Klik" },
          { key: "visitors", header: "Visitor" },
          { key: "visits", header: "Visit log" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          search: `${r.code} ${r.agent.name}`,
          cells: {
            code: <span className="font-medium">/r/{r.code}</span>,
            agent: r.agent.name,
            clicks: r.clicks,
            visitors: r.visitors,
            visits: r._count.visits,
          },
        }))}
      />
    </div>
  );
}
