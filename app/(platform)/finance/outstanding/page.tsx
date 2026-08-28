import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatRp } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

function agingBucket(days: number) {
  if (days <= 1) return "0-1";
  if (days <= 3) return "2-3";
  if (days <= 7) return "4-7";
  return ">7";
}

export default async function OutstandingPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const cols = await prisma.agentCollection.findMany({
    where: { ...tenantWhere(session), status: "received_by_agent" },
    include: { agent: true },
  });
  const now = Date.now();
  const buckets: Record<string, number> = { "0-1": 0, "2-3": 0, "4-7": 0, ">7": 0 };
  const byAgent: Record<string, { name: string; amount: number; oldest: number }> = {};
  for (const c of cols) {
    const days = Math.floor((now - c.collectedAt.getTime()) / 864e5);
    buckets[agingBucket(days)] += c.amount;
    const cur = byAgent[c.agentId] ?? { name: c.agent.name, amount: 0, oldest: 0 };
    cur.amount += c.amount;
    cur.oldest = Math.max(cur.oldest, days);
    byAgent[c.agentId] = cur;
  }
  const tone = (d: number): "success" | "warning" | "danger" =>
    d <= 1 ? "success" : d <= 3 ? "warning" : "danger";
  return (
    <div>
      <PageHeader title="Outstanding agen" subtitle="Dana jamaah yang masih berada di agen." />
      <div className="mb-6 grid gap-3 md:grid-cols-4">
        {Object.entries(buckets).map(([k, v]) => (
          <Card key={k}>
            <p className="text-xs uppercase tracking-[0.12em] text-muted">{k} hari</p>
            <p className="mt-2 text-xl font-semibold">{formatRp(v)}</p>
          </Card>
        ))}
      </div>
      <Card>
        <div className="space-y-3">
          {Object.entries(byAgent).map(([id, a]) => (
            <div key={id} className="flex items-center justify-between rounded-2xl bg-bg px-4 py-3">
              <div>
                <p className="font-medium">{a.name}</p>
                <p className="text-xs text-muted">Koleksi tertua {a.oldest} hari</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatRp(a.amount)}</p>
                <Badge tone={tone(a.oldest)}>{a.oldest <= 1 ? "Normal" : a.oldest <= 3 ? "Attention" : "Overdue"}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
