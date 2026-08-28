import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leadScope } from "@/lib/scope";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = req.nextUrl;
  const draw = Number(searchParams.get("draw") ?? 1);
  const start = Number(searchParams.get("start") ?? 0);
  const length = Number(searchParams.get("length") ?? 10);
  const search = (searchParams.get("search") ?? "").trim();
  const status = searchParams.get("status") ?? "";

  const where = {
    ...leadScope(session),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { phone: { contains: search } },
            { city: { contains: search } },
          ],
        }
      : {}),
  };

  const [recordsFiltered, rows] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      include: { agent: true, package: true, source: true },
      orderBy: { createdAt: "desc" },
      skip: start,
      take: length,
    }),
  ]);
  const recordsTotal = await prisma.lead.count({ where: leadScope(session) });

  return NextResponse.json({
    draw,
    recordsTotal,
    recordsFiltered,
    data: rows,
  });
}
