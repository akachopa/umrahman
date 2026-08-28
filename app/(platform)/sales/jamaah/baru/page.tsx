import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function NewJamaahPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  await prisma.lead.count({ where: tenantWhere(session) });
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Tambah Jamaah" subtitle="Jamaah terbentuk dari booking. Mulai dari lead yang siap closing." />
      <div className="card p-6">
        <p className="text-sm text-muted">
          Untuk menjaga alur CRM, buat jamaah melalui konversi lead → booking. Data identitas lengkap bisa dilengkapi di profil jamaah.
        </p>
        <Link href="/sales/leads" className="mt-4 inline-block">
          <Button>Pilih lead</Button>
        </Link>
      </div>
    </div>
  );
}
