import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { NetworkMap } from "@/components/map/network-map";
import { formatCompactRp } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AgentMapPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = tenantWhere(session);
  const [agents, branches, jamaah] = await Promise.all([
    prisma.agent.findMany({
      where: { ...tenant, lat: { not: null } },
      include: { _count: { select: { bookings: true } }, bookings: { select: { price: true } } },
    }),
    prisma.branch.findMany({ where: { ...tenant, lat: { not: null } } }),
    prisma.jamaah.findMany({ where: tenant, take: 40 }),
  ]);
  const points = [
    ...branches.filter((b) => b.lat && b.lng).map((b) => ({
      id: b.id,
      name: b.name,
      lat: b.lat!,
      lng: b.lng!,
      kind: "branch" as const,
      subtitle: "Cabang",
    })),
    ...agents.filter((a) => a.lat && a.lng).map((a) => ({
      id: a.id,
      name: a.name,
      lat: a.lat!,
      lng: a.lng!,
      kind: "agent" as const,
      subtitle: `${a.tier} · ${a.city}`,
      stats: `${a._count.bookings} jamaah · ${formatCompactRp(a.bookings.reduce((s, b) => s + b.price, 0))}`,
    })),
    ...jamaah
      .map((j) => {
        const agent = agents.find((a) => a.id === j.agentId);
        if (!agent?.lat || !agent.lng) return null;
        return {
          id: j.id,
          name: j.fullName,
          lat: agent.lat + (Math.random() - 0.5) * 0.08,
          lng: agent.lng + (Math.random() - 0.5) * 0.08,
          kind: "jamaah" as const,
          subtitle: j.city ?? "Jamaah",
        };
      })
      .filter(Boolean),
  ];
  return (
    <div>
      <PageHeader title="Peta agen" subtitle="Cabang, agen, dan sebaran jamaah di Indonesia." />
      <div className="mb-3 flex gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-accent inline-block" /> Cabang</span>
        <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-primary inline-block" /> Agen</span>
        <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-info inline-block" /> Jamaah</span>
      </div>
      <NetworkMap points={points as any} />
    </div>
  );
}
