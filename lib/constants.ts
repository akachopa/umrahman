export const ROLES = [
  { key: "super_admin", label: "Super Admin" },
  { key: "owner", label: "Owner" },
  { key: "admin", label: "Travel Admin" },
  { key: "branch_manager", label: "Branch Manager" },
  { key: "finance", label: "Finance" },
  { key: "marketing", label: "Marketing" },
  { key: "agent", label: "Agen" },
  { key: "sales", label: "Sales" },
] as const;

export type Role = (typeof ROLES)[number]["key"];

export const PIPELINE = [
  { key: "new_lead", label: "Lead Baru" },
  { key: "contacted", label: "Dihubungi" },
  { key: "follow_up", label: "Follow Up" },
  { key: "interested", label: "Tertarik" },
  { key: "booking", label: "Booking" },
  { key: "dp", label: "DP" },
  { key: "paid", label: "Lunas" },
  { key: "ready_to_depart", label: "Siap Berangkat" },
  { key: "lost", label: "Lost" },
] as const;

export const AGENT_STATUS = [
  { key: "candidate", label: "Kandidat" },
  { key: "onboarding", label: "Onboarding" },
  { key: "active", label: "Aktif" },
  { key: "inactive", label: "Nonaktif" },
  { key: "suspended", label: "Suspended" },
] as const;

export const AGENT_TIERS = [
  { key: "starter", label: "Starter" },
  { key: "silver", label: "Silver" },
  { key: "gold", label: "Gold" },
  { key: "platinum", label: "Platinum" },
] as const;

export const PACKAGE_STATUS = [
  { key: "draft", label: "Draft" },
  { key: "published", label: "Published" },
  { key: "nearly_full", label: "Hampir Penuh" },
  { key: "sold_out", label: "Sold Out" },
  { key: "closed", label: "Closed" },
] as const;

export const PAYMENT_METHODS = [
  { key: "va", label: "Virtual Account" },
  { key: "qris", label: "QRIS" },
  { key: "gateway", label: "Payment Gateway" },
  { key: "bank_transfer", label: "Transfer Bank" },
  { key: "cash_office", label: "Cash Kantor Pusat" },
  { key: "cash_branch", label: "Cash Cabang" },
  { key: "cash_agent", label: "Cash Agen" },
] as const;

export const INVOICE_STATUS = [
  { key: "draft", label: "Draft" },
  { key: "unpaid", label: "Belum Bayar" },
  { key: "partial", label: "Cicilan" },
  { key: "paid", label: "Lunas" },
  { key: "overdue", label: "Overdue" },
  { key: "cancelled", label: "Dibatalkan" },
] as const;

export const COMMISSION_STATUS = [
  { key: "estimated", label: "Estimasi" },
  { key: "earned", label: "Earned" },
  { key: "pending", label: "Pending" },
  { key: "available", label: "Available" },
  { key: "paid", label: "Dibayar" },
  { key: "cancelled", label: "Dibatalkan" },
] as const;

export const PERMISSIONS: Record<Role, string[]> = {
  super_admin: ["*"],
  owner: ["*"],
  admin: [
    "lead.*",
    "booking.*",
    "jamaah.*",
    "agent.*",
    "branch.view",
    "package.*",
    "invoice.view",
    "payment.view",
    "campaign.*",
    "content.*",
    "analytics.view",
  ],
  branch_manager: [
    "lead.*",
    "booking.view",
    "booking.create",
    "jamaah.*",
    "agent.view",
    "agent.create",
    "agent.update",
    "package.view",
    "invoice.view",
    "payment.view",
    "collection.view",
    "analytics.view",
  ],
  finance: [
    "invoice.*",
    "payment.*",
    "collection.*",
    "deposit.*",
    "commission.*",
    "booking.view",
    "jamaah.view",
    "lead.view",
    "analytics.view",
  ],
  marketing: [
    "campaign.*",
    "content.*",
    "lead.view",
    "lead.create",
    "package.view",
    "referral.view",
    "analytics.view",
  ],
  agent: [
    "lead.view",
    "lead.create",
    "lead.update",
    "booking.view",
    "booking.create",
    "jamaah.view",
    "jamaah.create",
    "package.view",
    "invoice.view",
    "payment.create",
    "collection.create",
    "commission.view",
    "content.view",
    "referral.view",
  ],
  sales: ["lead.view", "lead.create", "lead.update", "package.view"],
};

export function can(role: Role, perm: string) {
  const list = PERMISSIONS[role] ?? [];
  if (list.includes("*")) return true;
  if (list.includes(perm)) return true;
  const [ns] = perm.split(".");
  return list.includes(`${ns}.*`);
}

export const DEMO_ACCOUNTS = [
  { email: "owner@barakah.id", role: "Owner Travel", password: "Barakah123" },
  { email: "ahmad@barakah.id", role: "Agen", password: "Barakah123" },
  { email: "manager.bengkulu@barakah.id", role: "Branch Manager", password: "Barakah123" },
  { email: "finance@barakah.id", role: "Finance", password: "Barakah123" },
  { email: "marketing@barakah.id", role: "Marketing", password: "Barakah123" },
  { email: "superadmin@umrahman.id", role: "Super Admin", password: "Barakah123" },
];
