import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function ReferralRedirect({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const ref = await prisma.referralLink.findFirst({
    where: { code },
    include: { agent: true },
  });
  if (!ref) redirect("/");
  await prisma.referralLink.update({
    where: { id: ref.id },
    data: { clicks: { increment: 1 }, visitors: { increment: 1 } },
  });
  await prisma.referralVisit.create({
    data: {
      id: `rv_${Date.now().toString(36)}`,
      tenantId: ref.tenantId,
      referralId: ref.id,
    },
  });
  redirect(`/agen/${ref.agent.slug}`);
}
