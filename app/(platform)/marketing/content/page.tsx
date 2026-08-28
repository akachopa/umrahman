import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { redirect } from "next/navigation";

export default async function ContentCenterPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.marketingContent.findMany({ where: tenantWhere(session) });
  const agent = session.agentId
    ? await prisma.agent.findUnique({ where: { id: session.agentId } })
    : null;
  return (
    <div>
      <PageHeader title="Content Center" subtitle="Materi resmi yang bisa dipersonalisasi agen." />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((c) => {
          const caption = (c.body ?? c.caption ?? "")
            .replaceAll("{agent_name}", agent?.name ?? "Ahmad Fauzan")
            .replaceAll("{travel_name}", "Barakah Haramain")
            .replaceAll("{whatsapp}", agent?.whatsapp ?? "0812-xxxx")
            .replaceAll("{package}", "Umrah November 2026")
            .replaceAll("{jamaah}", "Bapak/Ibu");
          return (
            <Card key={c.id}>
              <p className="text-xs uppercase tracking-[0.12em] text-muted">{c.type}</p>
              <p className="mt-2 font-semibold">{c.title}</p>
              {c.image ? <img src={c.image} alt="" className="mt-3 h-40 w-full rounded-xl object-cover" /> : null}
              <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-bg p-3 text-sm font-sans">{caption}</pre>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
