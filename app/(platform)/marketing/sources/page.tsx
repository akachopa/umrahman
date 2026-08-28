import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { redirect } from "next/navigation";

export default async function SourcesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const sources = await prisma.leadSource.findMany({
    where: tenantWhere(session),
    include: { _count: { select: { leads: true } } },
  });
  const max = Math.max(1, ...sources.map((s) => s._count.leads));
  return (
    <div>
      <PageHeader title="Lead source" subtitle="Channel marketing paling produktif." />
      <div className="grid gap-3 md:grid-cols-2">
        {sources.map((s) => (
          <Card key={s.id}>
            <div className="flex justify-between">
              <p className="font-medium">{s.name}</p>
              <p className="text-sm text-muted">{s._count.leads} leads</p>
            </div>
            <div className="mt-3 h-2 rounded-full bg-line">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${(s._count.leads / max) * 100}%` }} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
