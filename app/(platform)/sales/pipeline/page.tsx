import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leadScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { PIPELINE } from "@/lib/constants";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const leads = await prisma.lead.findMany({
    where: leadScope(session),
    include: { agent: true },
    orderBy: { updatedAt: "desc" },
  });
  const columns = PIPELINE.filter((p) => p.key !== "lost");
  return (
    <div>
      <PageHeader title="Pipeline" subtitle="Pindahkan calon jamaah dari lead sampai lunas." />
      <div className="flex gap-3 overflow-x-auto pb-4">
        {columns.map((col) => {
          const items = leads.filter((l) => l.status === col.key);
          return (
            <Card key={col.key} className="min-w-[240px] w-60 shrink-0 p-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{col.label}</p>
                <span className="text-xs text-muted">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.slice(0, 12).map((l) => (
                  <Link key={l.id} href={`/sales/leads/${l.id}`} className="block rounded-xl bg-bg p-3 hover:bg-line/60">
                    <p className="text-sm font-medium">{l.name}</p>
                    <p className="text-xs text-muted">{l.agent?.name ?? l.city}</p>
                  </Link>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
