import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function MicrositesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const agents = await prisma.agent.findMany({
    where: { ...tenantWhere(session), status: "active" },
    include: { referrals: true },
  });
  return (
    <div>
      <PageHeader title="Microsite agen" subtitle="Halaman publik, QR, dan CTA konsultasi." />
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {agents.map((a) => (
          <Card key={a.id}>
            <p className="font-medium">{a.name}</p>
            <p className="text-xs text-muted">/agen/{a.slug}</p>
            <Link href={`/agen/${a.slug}`} className="mt-3 inline-block text-sm text-primary" target="_blank">
              Buka halaman
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
