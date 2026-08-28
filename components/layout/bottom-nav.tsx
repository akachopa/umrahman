"use client";

import { cn } from "@/lib/cn";
import { Home, Plus, Sparkles, User, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function BottomNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const items = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/sales/leads", label: "Leads", icon: Users },
    { href: "__plus__", label: "+", icon: Plus },
    { href: "/marketing/content", label: "Marketing", icon: Sparkles },
    { href: "/settings", label: "Profil", icon: User },
  ];
  return (
    <>
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-line bg-surface/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {items.map((it) => {
            const Icon = it.icon;
            if (it.href === "__plus__") {
              return (
                <button
                  key="plus"
                  onClick={() => setOpen(true)}
                  className="flex flex-col items-center justify-center py-2"
                >
                  <span className="-mt-5 grid h-12 w-12 place-items-center rounded-full bg-primary text-white shadow-lg">
                    <Plus className="h-5 w-5" />
                  </span>
                </button>
              );
            }
            const active = pathname === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 text-[10px]",
                  active ? "text-primary" : "text-muted"
                )}
              >
                <Icon className="h-5 w-5" />
                {it.label}
              </Link>
            );
          })}
        </div>
      </nav>
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-primary/40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-0 inset-x-0 rounded-t-[20px] bg-surface p-5 pb-8">
            <p className="mb-3 text-sm font-semibold">Aksi cepat</p>
            {[
              ["/sales/leads/baru", "Tambah Lead"],
              ["/sales/jamaah/baru", "Tambah Jamaah"],
              ["/sales/bookings/baru", "Buat Booking"],
              ["/finance/payments/baru", "Terima Pembayaran"],
            ].map(([href, label]) => (
              <button
                key={href}
                className="mb-2 w-full rounded-[12px] border border-line px-4 py-3 text-left text-sm hover:bg-bg"
                onClick={() => {
                  setOpen(false);
                  router.push(href);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
