"use client";

import { cn } from "@/lib/cn";
import type { Session } from "@/lib/auth";
import {
  Activity,
  BarChart3,
  Building2,
  CalendarDays,
  CircleDollarSign,
  CreditCard,
  FileText,
  Globe,
  Home,
  Layers,
  LayoutDashboard,
  Map,
  Megaphone,
  Package,
  Settings,
  Share2,
  Sparkles,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };
type Group = { label: string; items: Item[] };

function menuFor(role: Session["role"]): Group[] {
  if (role === "super_admin") {
    return [
      {
        label: "Platform",
        items: [
          { href: "/super", label: "Overview", icon: LayoutDashboard },
          { href: "/super/tenants", label: "Tenant", icon: Building2 },
          { href: "/settings", label: "Pengaturan", icon: Settings },
        ],
      },
    ];
  }
  if (role === "agent" || role === "sales") {
    return [
      {
        label: "Agen",
        items: [
          { href: "/dashboard", label: "Home", icon: Home },
          { href: "/sales/leads", label: "Leads", icon: Users },
          { href: "/sales/bookings", label: "Booking", icon: FileText },
          { href: "/packages", label: "Paket", icon: Package },
          { href: "/finance/invoices", label: "Invoice", icon: CircleDollarSign },
          { href: "/finance/commissions", label: "Komisi", icon: Wallet },
          { href: "/marketing/content", label: "Marketing", icon: Sparkles },
          { href: "/network/agents", label: "Profil", icon: Users },
        ],
      },
    ];
  }
  const groups: Group[] = [
    {
      label: "Utama",
      items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      label: "Sales",
      items: [
        { href: "/sales/leads", label: "Leads", icon: Users },
        { href: "/sales/pipeline", label: "Pipeline", icon: Layers },
        { href: "/sales/bookings", label: "Bookings", icon: FileText },
        { href: "/sales/jamaah", label: "Jamaah", icon: Users },
        { href: "/sales/activities", label: "Activities", icon: Activity },
      ],
    },
    {
      label: "Network",
      items: [
        { href: "/network/branches", label: "Cabang", icon: Building2 },
        { href: "/network/agents", label: "Agen", icon: Users },
        { href: "/network/map", label: "Peta Agen", icon: Map },
        { href: "/network/performance", label: "Performa", icon: Target },
      ],
    },
    {
      label: "Packages",
      items: [
        { href: "/packages", label: "Paket", icon: Package },
        { href: "/packages/schedule", label: "Jadwal", icon: CalendarDays },
        { href: "/packages/availability", label: "Ketersediaan", icon: Layers },
      ],
    },
  ];
  if (role !== "marketing") {
    groups.push({
      label: "Finance",
      items: [
        { href: "/finance/invoices", label: "Invoice", icon: FileText },
        { href: "/finance/payments", label: "Payments", icon: CreditCard },
        { href: "/finance/collections", label: "Koleksi Agen", icon: Wallet },
        { href: "/finance/deposits", label: "Setoran", icon: CircleDollarSign },
        { href: "/finance/outstanding", label: "Outstanding", icon: Wallet },
        { href: "/finance/commissions", label: "Komisi", icon: Wallet },
      ],
    });
  }
  groups.push({
    label: "Marketing",
    items: [
      { href: "/marketing/campaigns", label: "Campaign", icon: Megaphone },
      { href: "/marketing/content", label: "Content Center", icon: Sparkles },
      { href: "/marketing/referral", label: "Referral", icon: Share2 },
      { href: "/marketing/microsites", label: "Microsite", icon: Globe },
      { href: "/marketing/sources", label: "Lead Source", icon: BarChart3 },
    ],
  });
  groups.push({
    label: "Lainnya",
    items: [
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/settings", label: "Pengaturan", icon: Settings },
    ],
  });
  return groups;
}

export function Sidebar({ session, onNavigate }: { session: Session; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = menuFor(session.role);
  return (
    <aside className="flex h-full flex-col bg-primary text-white">
      <div className="px-5 py-5">
        <Link href={session.role === "super_admin" ? "/super" : "/dashboard"} className="block">
          <p className="font-[family-name:var(--font-cormorant)] text-2xl tracking-wide">Umrahman</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-accent">Sales Network</p>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-6 no-scrollbar">
        {groups.map((g) => (
          <div key={g.label} className="mb-4">
            {session.role !== "agent" ? (
              <p className="px-3 pb-1 text-[10px] uppercase tracking-[0.16em] text-white/40">{g.label}</p>
            ) : null}
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm transition",
                      active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
