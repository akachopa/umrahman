import { getSession } from "@/lib/auth";
import { getDashboard } from "@/lib/dashboard";
import { formatCompactRp, formatRp, relativeTime } from "@/lib/format";
import { KpiCard } from "@/components/ui/kpi-card";
import { Card } from "@/components/ui/card";
import { Funnel, RevenueChart } from "@/components/charts/dashboard-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "super_admin") redirect("/super");
  const data = await getDashboard(session);
  const hour = 9;
  const hello = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : "Selamat sore";
  const isAgent = session.role === "agent";

  const wallet = Object.fromEntries(
    data.commissionWallet.map((w) => [w.status, w._sum.amount ?? 0])
  );

  const followups = isAgent
    ? await prisma.leadTask.findMany({
        where: { tenantId: session.tenantId ?? "", status: "open" },
        include: { lead: true },
        orderBy: { dueAt: "asc" },
        take: 7,
      })
    : [];

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-accent">
            {isAgent ? "Agent workspace" : "Executive dashboard"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {hello}, {session.name.split(" ")[0]}.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Ringkasan mesin penjualan travel hari ini.
          </p>
        </div>
        {isAgent ? (
          <div className="flex flex-wrap gap-2">
            <Link href="/sales/leads/baru"><Button>Tambah Lead</Button></Link>
            <Link href="/packages"><Button variant="outline">Share Paket</Button></Link>
          </div>
        ) : null}
      </div>

      {isAgent ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Sales bulan ini" value={formatCompactRp(data.kpis.revenue)} delta={data.kpis.revenueDelta} />
          <KpiCard label="Jamaah" value={String(data.kpis.jamaah)} delta={data.kpis.jamaahDelta} />
          <KpiCard label="Leads" value={String(data.kpis.leads)} delta={data.kpis.leadsDelta} />
          <KpiCard label="Follow-up" value={String(followups.length)} hint="tugas terbuka" />
        </div>
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Revenue" value={formatCompactRp(data.kpis.revenue)} delta={data.kpis.revenueDelta} />
          <KpiCard label="Jamaah" value={String(data.kpis.jamaah)} delta={data.kpis.jamaahDelta} />
          <KpiCard label="Leads" value={String(data.kpis.leads)} delta={data.kpis.leadsDelta} />
          <KpiCard label="Conversion" value={`${data.kpis.conversion.toFixed(1)}%`} hint={`${data.kpis.bookings} booking`} />
          <KpiCard label="Agen aktif" value={String(data.kpis.agents)} hint={`${data.kpis.agentsDelta >= 0 ? "+" : ""}${data.kpis.agentsDelta} vs awal bulan`} />
          <KpiCard
            label="Outstanding agen"
            value={formatCompactRp(data.kpis.outstanding)}
            hint={`${data.kpis.outstandingAgents} agen · ${data.kpis.overdueAgents} > 3 hari`}
            alert={data.kpis.overdueAgents > 0}
          />
          <KpiCard label="Piutang jamaah" value={formatCompactRp(data.kpis.receivable)} />
          <KpiCard label="Sales" value={String(data.kpis.bookings)} hint="booking bulan ini" />
        </div>
      )}

      {!isAgent ? (
        <div className="mb-6 grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1 border-warning/30">
            <p className="text-xs uppercase tracking-[0.14em] text-warning">Needs attention</p>
            <ul className="mt-3 space-y-3 text-sm">
              <li>{data.kpis.overdueAgents} agen memiliki outstanding lebih dari 3 hari.</li>
              <li>{data.kpis.followupStale} lead belum dihubungi selama 48 jam.</li>
              {data.packages[0] ? (
                <li>
                  {data.packages[0].name} sudah{" "}
                  {Math.round((data.packages[0].bookedSeats / data.packages[0].quota) * 100)}% terisi.
                </li>
              ) : null}
            </ul>
          </Card>
          <Card className="lg:col-span-2">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">Outstanding collection</p>
            <p className="mt-2 text-3xl font-semibold">{formatRp(data.kpis.outstanding)}</p>
            <p className="mt-1 text-sm text-muted">
              {data.kpis.outstandingAgents} agen masih memiliki dana jamaah · {data.kpis.overdueAgents} agen {">"} 3 hari
            </p>
            <Link href="/finance/outstanding" className="mt-4 inline-block text-sm text-primary">
              Buka aging →
            </Link>
          </Card>
        </div>
      ) : (
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {[
            ["Available", wallet.available ?? 0],
            ["Pending", wallet.pending ?? 0],
            ["Paid", wallet.paid ?? 0],
          ].map(([k, v]) => (
            <Card key={String(k)}>
              <p className="text-xs uppercase tracking-[0.14em] text-muted">{k as string}</p>
              <p className="mt-2 text-2xl font-semibold">{formatRp(v as number)}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <p className="mb-4 text-sm font-semibold">Revenue trend</p>
          <RevenueChart data={data.daily} />
        </Card>
        <Card>
          <p className="mb-4 text-sm font-semibold">Sales funnel</p>
          <Funnel items={data.funnel} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Top agen</p>
            <Link href="/network/performance" className="text-xs text-primary">Leaderboard</Link>
          </div>
          <div className="space-y-3">
            {data.topAgents.map((t, i) => (
              <div key={t.agent!.id} className="flex items-center gap-3">
                <span className="w-6 text-sm text-muted">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{t.agent!.name}</p>
                  <p className="text-xs text-muted">{t.agent!.city}</p>
                </div>
                <Badge tone="gold">{t.agent!.tier}</Badge>
                <div className="text-right">
                  <p className="text-sm font-medium">{t.jamaah} jamaah</p>
                  <p className="text-xs text-muted">{formatCompactRp(t.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="mb-4 text-sm font-semibold">Aktivitas terbaru</p>
          <div className="space-y-3">
            {data.recentActivity.map((a) => (
              <div key={a.id} className="flex gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-accent" />
                <div>
                  <p className="text-sm">{a.title}</p>
                  <p className="text-xs text-muted">
                    {a.lead.name} · {relativeTime(a.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {!isAgent ? (
        <Card className="mt-4">
          <p className="mb-4 text-sm font-semibold">Performa cabang</p>
          <div className="grid gap-3 md:grid-cols-3">
            {data.branches.map((b) => (
              <div key={b.id} className="rounded-2xl bg-bg p-4">
                <p className="font-medium">{b.name}</p>
                <p className="mt-2 text-xs text-muted">
                  {b._count.agents} agen · {b._count.leads} leads · {b._count.bookings} booking
                </p>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="mt-4">
          <p className="mb-4 text-sm font-semibold">Follow-up</p>
          <div className="space-y-3">
            {followups.map((t) => (
              <Link key={t.id} href={`/sales/leads/${t.leadId}`} className="block rounded-2xl bg-bg p-4">
                <p className="text-sm font-medium">{t.title}</p>
                <p className="text-xs text-muted">{t.note}</p>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
