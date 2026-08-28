import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { formatDateTime } from "@/lib/format";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.leadActivity.findMany({
    where: tenantWhere(session),
    include: { lead: true },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  return (
    <div>
      <PageHeader title="Activities" subtitle="Timeline sales di seluruh jaringan." />
      <div className="card divide-y divide-line">
        {rows.map((a) => (
          <Link key={a.id} href={`/sales/leads/${a.leadId}`} className="flex items-start gap-4 px-5 py-4 hover:bg-bg">
            <div className="mt-1.5 h-2 w-2 rounded-full bg-accent" />
            <div className="flex-1">
              <p className="text-sm font-medium">{a.title}</p>
              <p className="text-xs text-muted">
                {a.lead.name} · {a.userName} · {formatDateTime(a.createdAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
