import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge, statusTone } from "@/components/ui/badge";
import { redirect } from "next/navigation";

export default async function AvailabilityPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.package.findMany({ where: tenantWhere(session) });
  return (
    <div>
      <PageHeader title="Ketersediaan seat" />
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((p) => {
          const pct = Math.min(100, Math.round((p.bookedSeats / Math.max(p.quota, 1)) * 100));
          return (
            <Card key={p.id}>
              <div className="flex items-start justify-between">
                <p className="font-medium">{p.name}</p>
                <Badge tone={statusTone(p.status)}>{p.status}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted">{p.bookedSeats} / {p.quota} seat</p>
              <div className="mt-3 h-2 rounded-full bg-line">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
