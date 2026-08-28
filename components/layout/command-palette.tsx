"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/lib/constants";

const COMMANDS = [
  { label: "Tambah Lead", href: "/sales/leads/baru", keywords: "lead baru add" },
  { label: "Buat Booking", href: "/sales/bookings/baru", keywords: "booking create" },
  { label: "Buat Invoice", href: "/finance/invoices", keywords: "invoice" },
  { label: "Cari Jamaah", href: "/sales/jamaah", keywords: "jamaah find" },
  { label: "Cari Agen", href: "/network/agents", keywords: "agen agent" },
  { label: "Peta Agen", href: "/network/map", keywords: "map peta" },
  { label: "Paket Umrah", href: "/packages", keywords: "package paket" },
  { label: "Outstanding", href: "/finance/outstanding", keywords: "finance setoran" },
  { label: "Komisi", href: "/finance/commissions", keywords: "commission wallet" },
  { label: "Dashboard", href: "/dashboard", keywords: "home" },
];

export function CommandPalette({
  open,
  onOpenChange,
  role,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  role: Role;
}) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const items = useMemo(() => {
    const s = q.toLowerCase();
    return COMMANDS.filter((c) => (c.label + c.keywords).toLowerCase().includes(s));
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) setQ("");
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90]">
      <div className="absolute inset-0 bg-primary/30 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative mx-auto mt-[12vh] w-full max-w-lg rounded-[20px] border border-line bg-surface shadow-2xl">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari perintah atau data…"
          className="h-14 w-full rounded-t-[20px] border-b border-line bg-transparent px-5 text-sm outline-none"
        />
        <div className="max-h-80 overflow-y-auto p-2">
          {items.map((it) => (
            <button
              key={it.href}
              className="flex w-full items-center rounded-[12px] px-3 py-2.5 text-left text-sm hover:bg-bg"
              onClick={() => {
                onOpenChange(false);
                router.push(role === "super_admin" && it.href === "/dashboard" ? "/super" : it.href);
              }}
            >
              {it.label}
            </button>
          ))}
          {items.length === 0 ? <p className="px-3 py-6 text-center text-sm text-muted">Tidak ada hasil</p> : null}
        </div>
      </div>
    </div>
  );
}
