import type { Session } from "./auth";
import type { Prisma } from "@prisma/client";

export function tenantWhere(session: Session): { tenantId: string } {
  if (!session.tenantId) {
    throw new Error("NO_TENANT");
  }
  return { tenantId: session.tenantId };
}

export function leadScope(session: Session): Prisma.LeadWhereInput {
  const base: Prisma.LeadWhereInput = tenantWhere(session);
  if (session.role === "agent" || session.role === "sales") {
    return { ...base, agentId: session.agentId ?? "__none__" };
  }
  if (session.role === "branch_manager") {
    return { ...base, branchId: session.branchId ?? "__none__" };
  }
  return base;
}

export function agentScope(session: Session): Prisma.AgentWhereInput {
  const base: Prisma.AgentWhereInput = tenantWhere(session);
  if (session.role === "agent") {
    return { ...base, id: session.agentId ?? "__none__" };
  }
  if (session.role === "branch_manager") {
    return { ...base, branchId: session.branchId ?? "__none__" };
  }
  return base;
}

export function bookingScope(session: Session): Prisma.BookingWhereInput {
  const base: Prisma.BookingWhereInput = tenantWhere(session);
  if (session.role === "agent" || session.role === "sales") {
    return { ...base, agentId: session.agentId ?? "__none__" };
  }
  if (session.role === "branch_manager") {
    return { ...base, branchId: session.branchId ?? "__none__" };
  }
  return base;
}

export function jamaahScope(session: Session): Prisma.JamaahWhereInput {
  const base: Prisma.JamaahWhereInput = tenantWhere(session);
  if (session.role === "agent") return { ...base, agentId: session.agentId ?? "__none__" };
  if (session.role === "branch_manager") return { ...base, branchId: session.branchId ?? "__none__" };
  return base;
}

export function invoiceScope(session: Session): Prisma.InvoiceWhereInput {
  const base: Prisma.InvoiceWhereInput = tenantWhere(session);
  if (session.role === "agent") {
    return { ...base, booking: { agentId: session.agentId ?? "__none__" } };
  }
  if (session.role === "branch_manager") {
    return { ...base, booking: { branchId: session.branchId ?? "__none__" } };
  }
  return base;
}
