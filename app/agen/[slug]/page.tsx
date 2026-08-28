import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { formatRp } from "@/lib/format";
import { Qr } from "@/components/ui/qr";
import { PublicConsultForm } from "@/components/public/consult-form";

export default async function AgentMicrosite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agent = await prisma.agent.findFirst({
    where: { slug, status: { in: ["active", "onboarding"] } },
    include: { tenant: true, branch: true, referrals: true },
  });
  if (!agent) notFound();
  const packages = await prisma.package.findMany({
    where: { tenantId: agent.tenantId, status: { in: ["published", "nearly_full"] } },
    orderBy: { departureDate: "asc" },
  });
  const wa = (agent.whatsapp ?? agent.phone ?? "").replace(/\D/g, "");
  const sitePath = `/agen/${agent.slug}`;
  return (
    <div className="min-h-screen bg-[#F7F8F6]">
      <div className="luxury-hero px-5 pb-16 pt-10 text-white">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-accent">{agent.tenant.name}</p>
          <div className="mt-6 flex items-center gap-4">
            <img src={agent.photo ?? ""} alt="" className="h-20 w-20 rounded-2xl border border-white/20" />
            <div>
              <h1 className="font-[family-name:var(--font-cormorant)] text-4xl">{agent.name}</h1>
              <p className="mt-1 text-sm text-white/70">
                Agen resmi · {agent.tier} · {agent.city}
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`https://wa.me/${wa}?text=${encodeURIComponent("Assalamualaikum, saya ingin konsultasi umrah.")}`} className="rounded-[10px] bg-accent px-5 py-3 text-sm font-semibold text-primary">
              Konsultasi Umrah
            </a>
            <a href="#paket" className="rounded-[10px] border border-white/20 px-5 py-3 text-sm">
              Lihat Paket
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card p-5 md:col-span-2">
            <p className="text-sm text-muted">{agent.bio}</p>
            <p className="mt-4 text-sm">{agent.whatsapp}</p>
            <p className="text-sm text-muted">{agent.branch?.name}</p>
          </div>
          <div className="card flex flex-col items-center p-5">
            <Qr value={sitePath} size={120} />
            <p className="mt-3 text-center text-xs text-muted">Scan untuk membuka halaman ini</p>
          </div>
        </div>
        <h2 id="paket" className="mt-12 font-[family-name:var(--font-cormorant)] text-3xl">Paket aktif</h2>
        <div className="mt-5 space-y-4">
          {packages.map((p) => (
            <div key={p.id} className="card overflow-hidden p-0 md:flex">
              {p.image ? <img src={p.image} alt="" className="h-40 w-full object-cover md:w-56" /> : null}
              <div className="p-5">
                <p className="font-semibold">{p.name}</p>
                <p className="mt-1 text-2xl font-semibold">{formatRp(p.price)}</p>
                <p className="text-sm text-muted">{p.duration} hari · {p.airline} · {p.promo}</p>
              </div>
            </div>
          ))}
        </div>
        <h2 className="mt-12 font-[family-name:var(--font-cormorant)] text-3xl">Form konsultasi</h2>
        <div className="card mt-5 p-6">
          <PublicConsultForm agentId={agent.id} tenantId={agent.tenantId} sourceId="src_agent_referral" />
        </div>
      </div>
    </div>
  );
}
