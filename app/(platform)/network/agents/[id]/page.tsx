import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCompactRp, formatRp } from "@/lib/format";
import { KpiCard } from "@/components/ui/kpi-card";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Qr } from "@/components/ui/qr";

export const dynamic = "force-dynamic";

export default async function AgentProfile({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const agent = await prisma.agent.findFirst({
    where: { id, ...tenantWhere(session) },
    include: {
      branch: true,
      leads: { take: 8, orderBy: { createdAt: "desc" } },
      bookings: { include: { jamaah: true, package: true }, take: 8, orderBy: { bookingDate: "desc" } },
      commissions: true,
      collections: { where: { status: "received_by_agent" } },
      referrals: true,
    },
  });
  if (!agent) notFound();
  const revenue = agent.bookings.reduce((s, b) => s + b.price, 0);
  const wallet = {
    available: agent.commissions.filter((c) => c.status === "available").reduce((s, c) => s + c.amount, 0),
    pending: agent.commissions.filter((c) => c.status === "pending").reduce((s, c) => s + c.amount, 0),
    paid: agent.commissions.filter((c) => c.status === "paid").reduce((s, c) => s + c.amount, 0),
  };
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const site = `${origin}/agen/${agent.slug}`;
  const ref = agent.referrals[0];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <img src={agent.photo ?? ""} alt="" className="h-16 w-16 rounded-2xl bg-primary" />
        <div className="flex-1">
          <PageHeader title={agent.name} subtitle={`${agent.agentCode} · ${agent.city} · ${agent.branch?.name ?? ""}`} />
        </div>
        <Badge tone="gold">{agent.tier} agent</Badge>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Jamaah" value={String(agent.bookings.length)} />
        <KpiCard label="Sales" value={formatCompactRp(revenue)} />
        <KpiCard label="Leads" value={String(agent.leads.length)} />
        <KpiCard label="Outstanding" value={formatCompactRp(agent.collections.reduce((s, c) => s + c.amount, 0))} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-sm font-semibold">Leads terbaru</p>
          <div className="mt-3 space-y-2">
            {agent.leads.map((l) => (
              <Link key={l.id} href={`/sales/leads/${l.id}`} className="flex justify-between rounded-xl bg-bg px-3 py-2 text-sm">
                <span>{l.name}</span>
                <span className="text-muted">{l.status}</span>
              </Link>
            ))}
          </div>
        </Card>
        <Card>
          <p className="text-sm font-semibold">QR & referral</p>
          <div className="mt-4 flex justify-center rounded-2xl bg-bg p-4">
            <Qr value={site || `https://umrahman.app/agen/${agent.slug}`} size={140} />
          </div>
          <p className="mt-3 text-xs text-muted break-all">{site || `/agen/${agent.slug}`}</p>
          {ref ? <p className="mt-2 text-sm">Kode: {ref.code} · {ref.clicks} klik</p> : null}
          <Link href={`/agen/${agent.slug}`} className="mt-3 inline-block text-sm text-primary" target="_blank">
            Buka microsite
          </Link>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card><p className="text-xs text-muted">Komisi available</p><p className="mt-1 text-xl font-semibold">{formatRp(wallet.available)}</p></Card>
        <Card><p className="text-xs text-muted">Pending</p><p className="mt-1 text-xl font-semibold">{formatRp(wallet.pending)}</p></Card>
        <Card><p className="text-xs text-muted">Paid</p><p className="mt-1 text-xl font-semibold">{formatRp(wallet.paid)}</p></Card>
      </div>
    </div>
  );
}
