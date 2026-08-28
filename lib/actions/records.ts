"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { tenantWhere } from "@/lib/scope";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function ctx() {
  const session = await getSession();
  if (!session || !session.tenantId) throw new Error("UNAUTHORIZED");
  return { session, tenant: tenantWhere(session) };
}

async function audit(action: string, entity: string, entityId: string, detail: string) {
  const session = await getSession();
  await prisma.auditLog.create({
    data: {
      id: `al_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      tenantId: session?.tenantId ?? null,
      userId: session?.userId ?? null,
      action,
      entity,
      entityId,
      detail,
    },
  });
}

function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function createLead(formData: FormData) {
  const { session, tenant } = await ctx();
  const agentId = session.role === "agent" ? session.agentId : String(formData.get("agentId") || session.agentId || "");
  const agent = agentId ? await prisma.agent.findFirst({ where: { id: agentId, ...tenant } }) : null;
  const lead = await prisma.lead.create({
    data: {
      id: id("lead"),
      tenantId: tenant.tenantId,
      name: String(formData.get("name")),
      phone: String(formData.get("phone")),
      whatsapp: String(formData.get("whatsapp") || formData.get("phone")),
      email: String(formData.get("email") || "") || null,
      city: String(formData.get("city") || "") || null,
      packageId: String(formData.get("packageId") || "") || null,
      budget: Number(formData.get("budget") || 0) || null,
      targetDeparture: String(formData.get("targetDeparture") || "") || null,
      sourceId: String(formData.get("sourceId") || "") || null,
      agentId: agent?.id ?? null,
      branchId: agent?.branchId ?? session.branchId,
      status: "new_lead",
      notes: String(formData.get("notes") || "") || null,
    },
  });
  await prisma.leadActivity.create({
    data: {
      id: id("act"),
      tenantId: tenant.tenantId,
      leadId: lead.id,
      type: "created",
      title: "Lead dibuat",
      userName: session.name,
    },
  });
  await audit("lead.create", "lead", lead.id, `${session.name} membuat lead ${lead.name}`);
  revalidatePath("/sales/leads");
  redirect(`/sales/leads/${lead.id}`);
}

export async function updateLeadStatus(leadId: string, status: string) {
  const { session, tenant } = await ctx();
  const owned = await prisma.lead.findFirst({ where: { id: leadId, ...tenant } });
  if (!owned) throw new Error("NOT_FOUND");
  await prisma.lead.update({ where: { id: leadId }, data: { status, lastContactAt: new Date() } });
  await prisma.leadActivity.create({
    data: {
      id: id("act"),
      tenantId: tenant.tenantId,
      leadId,
      type: "status",
      title: `Status diubah ke ${status}`,
      userName: session.name,
    },
  });
  revalidatePath(`/sales/leads/${leadId}`);
}

export async function addLeadActivity(formData: FormData) {
  const { session, tenant } = await ctx();
  const leadId = String(formData.get("leadId"));
  await prisma.leadActivity.create({
    data: {
      id: id("act"),
      tenantId: tenant.tenantId,
      leadId,
      type: String(formData.get("type") || "note"),
      title: String(formData.get("title")),
      note: String(formData.get("note") || "") || null,
      userName: session.name,
    },
  });
  await prisma.lead.update({ where: { id: leadId }, data: { lastContactAt: new Date() } });
  revalidatePath(`/sales/leads/${leadId}`);
}

export async function addLeadTask(formData: FormData) {
  const { tenant } = await ctx();
  const leadId = String(formData.get("leadId"));
  await prisma.leadTask.create({
    data: {
      id: id("task"),
      tenantId: tenant.tenantId,
      leadId,
      title: String(formData.get("title")),
      type: String(formData.get("type") || "follow_up"),
      dueAt: new Date(String(formData.get("dueAt"))),
      note: String(formData.get("note") || "") || null,
    },
  });
  revalidatePath(`/sales/leads/${leadId}`);
}

export async function deleteLead(idValue: string) {
  const { session, tenant } = await ctx();
  const ownedLead = await prisma.lead.findFirst({ where: { id: idValue, ...tenant } });
  if (!ownedLead) throw new Error("NOT_FOUND");
  await prisma.lead.delete({ where: { id: idValue } });
  await audit("lead.delete", "lead", idValue, `${session.name} menghapus lead`);
  revalidatePath("/sales/leads");
}

export async function convertLeadToBooking(formData: FormData) {
  const { session, tenant } = await ctx();
  const leadId = String(formData.get("leadId"));
  const lead = await prisma.lead.findFirst({ where: { id: leadId, ...tenant } });
  if (!lead) throw new Error("Lead tidak ditemukan");
  const pkg = await prisma.package.findFirst({
    where: { id: String(formData.get("packageId") || lead.packageId), ...tenant },
  });
  if (!pkg) throw new Error("Paket wajib dipilih");
  const jamaah = await prisma.jamaah.create({
    data: {
      id: id("jam"),
      tenantId: tenant.tenantId,
      fullName: lead.name,
      phone: lead.phone,
      email: lead.email,
      city: lead.city,
      province: lead.province,
      agentId: lead.agentId,
      branchId: lead.branchId,
    },
  });
  const count = await prisma.booking.count({ where: tenant });
  const booking = await prisma.booking.create({
    data: {
      id: id("bkg"),
      tenantId: tenant.tenantId,
      bookingCode: `BKG-26-${String(2000 + count)}`,
      leadId: lead.id,
      jamaahId: jamaah.id,
      packageId: pkg.id,
      agentId: lead.agentId,
      branchId: lead.branchId,
      price: pkg.price,
      commission: pkg.commission,
      paymentStatus: "unpaid",
    },
  });
  const invCount = await prisma.invoice.count({ where: tenant });
  const invoice = await prisma.invoice.create({
    data: {
      id: id("inv"),
      tenantId: tenant.tenantId,
      invoiceNo: `INV-TRV-2026-${String(1000 + invCount).padStart(6, "0")}`,
      bookingId: booking.id,
      total: pkg.price,
      dueDate: new Date(Date.now() + 45 * 864e5),
      status: "unpaid",
    },
  });
  const dp = 10_000_000;
  const rest = pkg.price - dp;
  await prisma.invoiceItem.createMany({
    data: [
      { id: id("it"), invoiceId: invoice.id, label: "DP", amount: dp, sort: 1 },
      { id: id("it"), invoiceId: invoice.id, label: "Cicilan 1", amount: Math.round(rest / 3), sort: 2 },
      { id: id("it"), invoiceId: invoice.id, label: "Cicilan 2", amount: Math.round(rest / 3), sort: 3 },
      { id: id("it"), invoiceId: invoice.id, label: "Pelunasan", amount: rest - 2 * Math.round(rest / 3), sort: 4 },
    ],
  });
  await prisma.commission.create({
    data: {
      id: id("com"),
      tenantId: tenant.tenantId,
      agentId: lead.agentId ?? session.agentId ?? "",
      bookingId: booking.id,
      amount: pkg.commission,
      status: "estimated",
    },
  });
  await prisma.package.update({ where: { id: pkg.id }, data: { bookedSeats: { increment: 1 } } });
  await prisma.lead.update({ where: { id: lead.id }, data: { status: "booking" } });
  await prisma.leadActivity.create({
    data: {
      id: id("act"),
      tenantId: tenant.tenantId,
      leadId: lead.id,
      type: "booking",
      title: `Booking ${booking.bookingCode} dibuat`,
      userName: session.name,
    },
  });
  revalidatePath("/sales/bookings");
  redirect(`/sales/bookings/${booking.id}`);
}

export async function createBranch(formData: FormData) {
  const { session, tenant } = await ctx();
  const row = await prisma.branch.create({
    data: {
      id: id("branch"),
      tenantId: tenant.tenantId,
      name: String(formData.get("name")),
      code: String(formData.get("code")).toUpperCase(),
      address: String(formData.get("address") || "") || null,
      province: String(formData.get("province") || "") || null,
      city: String(formData.get("city") || "") || null,
      lat: Number(formData.get("lat") || 0) || null,
      lng: Number(formData.get("lng") || 0) || null,
      phone: String(formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
    },
  });
  await audit("branch.create", "branch", row.id, `${session.name} membuat cabang ${row.name}`);
  revalidatePath("/network/branches");
  redirect(`/network/branches/${row.id}`);
}

export async function deleteBranch(idValue: string) {
  const { tenant } = await ctx();
  const ownedBranch = await prisma.branch.findFirst({ where: { id: idValue, ...tenant } });
  if (!ownedBranch) throw new Error("NOT_FOUND");
  await prisma.branch.delete({ where: { id: idValue } });
  revalidatePath("/network/branches");
}

export async function createAgent(formData: FormData) {
  const { session, tenant } = await ctx();
  const name = String(formData.get("name"));
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const count = await prisma.agent.count({ where: tenant });
  const code = `AGN${9300 + count}`;
  const agent = await prisma.agent.create({
    data: {
      id: id("agent"),
      tenantId: tenant.tenantId,
      agentCode: code,
      name,
      slug: `${slug}-${count}`,
      phone: String(formData.get("phone") || "") || null,
      whatsapp: String(formData.get("whatsapp") || formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
      city: String(formData.get("city") || "") || null,
      province: String(formData.get("province") || "") || null,
      lat: Number(formData.get("lat") || 0) || null,
      lng: Number(formData.get("lng") || 0) || null,
      branchId: String(formData.get("branchId") || "") || null,
      status: String(formData.get("status") || "candidate"),
      tier: String(formData.get("tier") || "starter"),
      salesTarget: Number(formData.get("salesTarget") || 0),
      photo: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0e3b34&textColor=c9a96e`,
    },
  });
  await prisma.referralLink.create({
    data: { id: id("ref"), tenantId: tenant.tenantId, agentId: agent.id, code },
  });
  await audit("agent.create", "agent", agent.id, `${session.name} menambah agen ${name}`);
  revalidatePath("/network/agents");
  redirect(`/network/agents/${agent.id}`);
}

export async function deleteAgent(idValue: string) {
  const { tenant } = await ctx();
  const ownedAgent = await prisma.agent.findFirst({ where: { id: idValue, ...tenant } });
  if (!ownedAgent) throw new Error("NOT_FOUND");
  await prisma.agent.delete({ where: { id: idValue } });
  revalidatePath("/network/agents");
}

export async function createPackage(formData: FormData) {
  const { tenant } = await ctx();
  const row = await prisma.package.create({
    data: {
      id: id("pkg"),
      tenantId: tenant.tenantId,
      name: String(formData.get("name")),
      code: String(formData.get("code")),
      category: String(formData.get("category") || "reguler"),
      description: String(formData.get("description") || "") || null,
      price: Number(formData.get("price")),
      duration: Number(formData.get("duration") || 9),
      departureCity: String(formData.get("departureCity") || "") || null,
      airline: String(formData.get("airline") || "") || null,
      hotelMadinah: String(formData.get("hotelMadinah") || "") || null,
      hotelMakkah: String(formData.get("hotelMakkah") || "") || null,
      quota: Number(formData.get("quota") || 45),
      commission: Number(formData.get("commission") || 0),
      status: String(formData.get("status") || "draft"),
      departureDate: formData.get("departureDate") ? new Date(String(formData.get("departureDate"))) : null,
      returnDate: formData.get("returnDate") ? new Date(String(formData.get("returnDate"))) : null,
    },
  });
  revalidatePath("/packages");
  redirect(`/packages/${row.id}`);
}

export async function deletePackage(idValue: string) {
  const { tenant } = await ctx();
  const ownedPkg = await prisma.package.findFirst({ where: { id: idValue, ...tenant } });
  if (!ownedPkg) throw new Error("NOT_FOUND");
  await prisma.package.delete({ where: { id: idValue } });
  revalidatePath("/packages");
}

export async function recordPayment(formData: FormData) {
  const { session, tenant } = await ctx();
  const invoiceId = String(formData.get("invoiceId"));
  const amount = Number(formData.get("amount"));
  const method = String(formData.get("method"));
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, ...tenant },
    include: { booking: true },
  });
  if (!invoice) throw new Error("Invoice tidak ditemukan");
  const payment = await prisma.payment.create({
    data: {
      id: id("pay"),
      tenantId: tenant.tenantId,
      invoiceId,
      amount,
      method,
      status: method === "va" || method === "qris" || method === "gateway" ? "verified" : "pending",
      paidAt: new Date(),
      notes: String(formData.get("notes") || "") || null,
      receivedBy: session.name,
    },
  });
  if (payment.status === "verified") {
    await applyPayment(invoice.id, amount);
  }
  if (method === "cash_agent" && invoice.booking.agentId) {
    await prisma.agentCollection.create({
      data: {
        id: id("col"),
        tenantId: tenant.tenantId,
        agentId: invoice.booking.agentId,
        paymentId: payment.id,
        amount,
        status: "received_by_agent",
        notes: "Diterima tunai oleh agen",
      },
    });
  }
  await audit("payment.create", "payment", payment.id, `${session.name} mencatat pembayaran ${amount}`);
  revalidatePath(`/finance/invoices/${invoice.id}`);
  redirect(`/finance/invoices/${invoice.id}`);
}

async function applyPayment(invoiceId: string, amount: number) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { booking: true, items: { orderBy: { sort: "asc" } } },
  });
  if (!invoice) return;
  const paidAmount = invoice.paidAmount + amount;
  const status = paidAmount >= invoice.total ? "paid" : "partial";
  await prisma.invoice.update({ where: { id: invoiceId }, data: { paidAmount, status } });
  await prisma.booking.update({
    where: { id: invoice.bookingId },
    data: { paymentStatus: status === "paid" ? "paid" : "partial" },
  });
  if (invoice.booking.leadId) {
    await prisma.lead.update({
      where: { id: invoice.booking.leadId },
      data: { status: status === "paid" ? "paid" : "dp" },
    });
  }
  await prisma.commission.updateMany({
    where: { bookingId: invoice.bookingId },
    data: { status: status === "paid" ? "available" : "pending" },
  });
}

export async function verifyPayment(paymentId: string) {
  const { session, tenant } = await ctx();
  const payment = await prisma.payment.findFirst({ where: { id: paymentId, ...tenant } });
  if (!payment) return;
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "verified", verifiedBy: session.name, paidAt: payment.paidAt ?? new Date() },
  });
  await applyPayment(payment.invoiceId, payment.amount);
  await audit("payment.verify", "payment", paymentId, `${session.name} memverifikasi pembayaran`);
  revalidatePath("/finance/payments");
}

export async function createDeposit(formData: FormData) {
  const { session, tenant } = await ctx();
  const agentId = session.role === "agent" ? session.agentId! : String(formData.get("agentId"));
  await prisma.agentDeposit.create({
    data: {
      id: id("dep"),
      tenantId: tenant.tenantId,
      agentId,
      amount: Number(formData.get("amount")),
      bank: String(formData.get("bank") || "BSI"),
      notes: String(formData.get("notes") || "") || null,
      status: "pending",
    },
  });
  revalidatePath("/finance/deposits");
  redirect("/finance/deposits");
}

export async function verifyDeposit(depositId: string) {
  const { session, tenant } = await ctx();
  const dep = await prisma.agentDeposit.findFirst({ where: { id: depositId, ...tenant } });
  if (!dep) return;
  await prisma.agentDeposit.update({
    where: { id: depositId },
    data: { status: "verified", verifiedBy: session.name, verifiedAt: new Date() },
  });
  const cols = await prisma.agentCollection.findMany({
    where: { agentId: dep.agentId, status: "received_by_agent" },
    orderBy: { collectedAt: "asc" },
  });
  let left = dep.amount;
  for (const c of cols) {
    if (left <= 0) break;
    await prisma.agentCollection.update({
      where: { id: c.id },
      data: { status: "deposited", depositId },
    });
    left -= c.amount;
  }
  await audit("deposit.verify", "deposit", depositId, `${session.name} memverifikasi setoran`);
  revalidatePath("/finance/deposits");
  revalidatePath("/finance/outstanding");
}

export async function settleCommission(formData: FormData) {
  const { session, tenant } = await ctx();
  const agentId = String(formData.get("agentId"));
  const amount = Number(formData.get("amount"));
  await prisma.commissionSettlement.create({
    data: {
      id: id("set"),
      tenantId: tenant.tenantId,
      agentId,
      period: String(formData.get("period") || "2026-08"),
      amount,
      bank: String(formData.get("bank") || "BSI"),
      status: "paid",
      notes: String(formData.get("notes") || "") || null,
    },
  });
  await prisma.commission.updateMany({
    where: { agentId, status: "available", ...tenant },
    data: { status: "paid", paidAt: new Date() },
  });
  await audit("commission.pay", "commission", agentId, `${session.name} payout ${amount}`);
  revalidatePath("/finance/commissions");
  redirect("/finance/commissions");
}

export async function createCampaign(formData: FormData) {
  const { tenant } = await ctx();
  await prisma.campaign.create({
    data: {
      id: id("camp"),
      tenantId: tenant.tenantId,
      name: String(formData.get("name")),
      packageId: String(formData.get("packageId") || "") || null,
      description: String(formData.get("description") || "") || null,
      startAt: formData.get("startAt") ? new Date(String(formData.get("startAt"))) : null,
      endAt: formData.get("endAt") ? new Date(String(formData.get("endAt"))) : null,
    },
  });
  revalidatePath("/marketing/campaigns");
  redirect("/marketing/campaigns");
}

export async function updateTravelProfile(formData: FormData) {
  const { tenant } = await ctx();
  await prisma.tenant.update({
    where: { id: tenant.tenantId },
    data: {
      name: String(formData.get("name")),
      legalName: String(formData.get("legalName") || "") || null,
      licenseNumber: String(formData.get("licenseNumber") || "") || null,
      address: String(formData.get("address") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
      website: String(formData.get("website") || "") || null,
      whatsapp: String(formData.get("whatsapp") || "") || null,
      instagram: String(formData.get("instagram") || "") || null,
      bankName: String(formData.get("bankName") || "") || null,
      bankAccount: String(formData.get("bankAccount") || "") || null,
      bankHolder: String(formData.get("bankHolder") || "") || null,
      primaryColor: String(formData.get("primaryColor") || "#0E3B34"),
      secondaryColor: String(formData.get("secondaryColor") || "#C9A96E"),
    },
  });
  revalidatePath("/settings");
}
