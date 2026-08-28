"use client";

import type { Session } from "@/lib/auth";
import { Bell, Menu, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { CommandPalette } from "./command-palette";
import { logoutAction } from "@/lib/actions/auth";

export function Topbar({
  session,
  tenantName,
  unread,
  onMenu,
}: {
  session: Session;
  tenantName?: string;
  unread: number;
  onMenu: () => void;
}) {
  const [cmd, setCmd] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur md:px-6">
        <button className="grid h-9 w-9 place-items-center rounded-[10px] hover:bg-bg lg:hidden" onClick={onMenu}>
          <Menu className="h-5 w-5" />
        </button>
        <button
          onClick={() => setCmd(true)}
          className="hidden md:flex h-10 flex-1 max-w-md items-center gap-2 rounded-[10px] border border-line bg-bg px-3 text-sm text-muted"
        >
          <Search className="h-4 w-4" />
          Cari jamaah, agen, booking…
          <kbd className="ml-auto rounded-md border border-line bg-surface px-1.5 text-[10px]">⌘K</kbd>
        </button>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setCmd(true)}>
            <Search className="h-4 w-4" />
          </Button>
          <a href="/notifications" className="relative grid h-9 w-9 place-items-center rounded-[10px] hover:bg-bg">
            <Bell className="h-4 w-4" />
            {unread > 0 ? (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
            ) : null}
          </a>
          <div className="hidden sm:block text-right mr-1">
            <p className="text-sm font-medium leading-tight">{session.name}</p>
            <p className="text-[11px] text-muted">{tenantName ?? session.role}</p>
          </div>
          <form action={logoutAction}>
            <Button variant="outline" size="sm" type="submit">
              Keluar
            </Button>
          </form>
        </div>
      </header>
      <CommandPalette open={cmd} onOpenChange={setCmd} role={session.role} />
    </>
  );
}
