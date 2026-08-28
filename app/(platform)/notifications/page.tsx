import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const rows = await prisma.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageHeader title="Notifikasi" />
      <div className="space-y-3">
        {rows.map((n) => (
          <Link key={n.id} href={n.href ?? "/dashboard"}>
            <Card>
              <p className="font-medium">{n.title}</p>
              <p className="text-sm text-muted">{n.body}</p>
              <p className="mt-1 text-xs text-muted">{formatDateTime(n.createdAt)}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
