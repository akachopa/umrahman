"use client";

import type { Session } from "@/lib/auth";
import { useState } from "react";
import { BottomNav } from "./bottom-nav";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({
  session,
  tenantName,
  unread,
  children,
}: {
  session: Session;
  tenantName?: string;
  unread: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const isAgent = session.role === "agent" || session.role === "sales";
  return (
    <div className="min-h-screen bg-bg">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[260px]">
        <Sidebar session={session} />
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-primary/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[260px]">
            <Sidebar session={session} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
      <div className="lg:pl-[260px]">
        <Topbar session={session} tenantName={tenantName} unread={unread} onMenu={() => setOpen(true)} />
        <main className={`px-4 py-6 md:px-8 ${isAgent ? "pb-24 md:pb-8" : "pb-10"}`}>{children}</main>
      </div>
      {isAgent ? <BottomNav /> : null}
    </div>
  );
}
