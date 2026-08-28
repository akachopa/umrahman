import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { redirect } from "next/navigation";

export default async function SchedulePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.package.findMany({
    where: { ...tenantWhere(session), departureDate: { not: null } },
    orderBy: { departureDate: "asc" },
  });
  return (
    <div>
      <PageHeader title="Jadwal keberangkatan" />
      <div className="space-y-3">
        {rows.map((p) => (
          <Card key={p.id} className="flex items-center justify-between">
            <div>
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-muted">{p.departureCity} · {p.airline}</p>
            </div>
            <p className="text-sm">{formatDate(p.departureDate)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
