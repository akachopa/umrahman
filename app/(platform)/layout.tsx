import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppShell } from "@/components/layout/app-shell";
import { redirect } from "next/navigation";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = session.tenantId
    ? await prisma.tenant.findUnique({ where: { id: session.tenantId } })
    : null;
  const unread = await prisma.notification.count({
    where: { userId: session.userId, readAt: null },
  });
  return (
    <AppShell session={session} tenantName={tenant?.name} unread={unread}>
      {children}
    </AppShell>
  );
}
