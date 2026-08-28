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
        emptyTitle="Belum ada jamaah"
        emptyHint="Jamaah muncul setelah lead dikonversi menjadi booking."
        emptyActionHref="/sales/leads"
        emptyActionLabel="Buka Leads"
        columns={[
          { key: "fullName", header: "Nama" },
          { key: "phone", header: "HP" },
          { key: "city", header: "Kota" },
          { key: "agent", header: "Agen" },
          { key: "package", header: "Paket" },
          { key: "createdAt", header: "Terdaftar" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          href: `/sales/jamaah/${r.id}`,
          search: `${r.fullName} ${r.phone ?? ""} ${r.city ?? ""}`,
          cells: {
            fullName: <span className="font-medium">{r.fullName}</span>,
            phone: r.phone ?? "—",
            city: r.city ?? "—",
            agent: r.agent?.name ?? "—",
            package: r.bookings[0]?.package.name ?? "—",
            createdAt: formatDate(r.createdAt),
          },
        }))}
      />
    </div>
  );
}
