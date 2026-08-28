import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jamaahScope } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { formatDate } from "@/lib/format";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function JamaahPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.jamaah.findMany({
    where: jamaahScope(session),
    include: { agent: true, bookings: { include: { package: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageHeader title="Jamaah" subtitle="Data jamaah setelah booking." />
      <DataTable
        rows={rows}
        emptyTitle="Belum ada jamaah"
        emptyHint="Jamaah muncul setelah lead dikonversi menjadi booking."
        emptyActionHref="/sales/leads"
        emptyActionLabel="Buka Leads"
        viewHref={(r) => `/sales/jamaah/${r.id}`}
        columns={[
          { key: "fullName", header: "Nama", render: (r) => <span className="font-medium">{r.fullName}</span> },
          { key: "phone", header: "HP" },
          { key: "city", header: "Kota" },
          { key: "agent", header: "Agen", render: (r) => r.agent?.name ?? "—" },
          { key: "package", header: "Paket", render: (r) => r.bookings[0]?.package.name ?? "—" },
          { key: "createdAt", header: "Terdaftar", render: (r) => formatDate(r.createdAt) },
        ]}
      />
    </div>
  );
}
