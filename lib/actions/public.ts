"use server";

import { prisma } from "@/lib/db";

export async function publicConsult(_: { ok?: boolean; error?: string } | null, formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  if (!name || !phone) return { error: "Nama dan HP wajib diisi." };
  const tenantId = String(formData.get("tenantId"));
  const agentId = String(formData.get("agentId"));
  const lead = await prisma.lead.create({
    data: {
      id: `lead_pub_${Date.now().toString(36)}`,
      tenantId,
      name,
      phone,
      whatsapp: phone,
      city: String(formData.get("city") || "") || null,
      notes: String(formData.get("notes") || "") || null,
      agentId,
      sourceId: String(formData.get("sourceId") || "") || null,
      status: "new_lead",
    },
  });
  const agent = await prisma.agent.findUnique({ where: { id: agentId } });
  await prisma.leadActivity.create({
    data: {
      id: `act_pub_${Date.now().toString(36)}`,
      tenantId,
      leadId: lead.id,
      type: "created",
      title: "Lead dari microsite agen",
      userName: agent?.name ?? "Public",
    },
  });
  return { ok: true };
}
