"use client";

import { loginAction } from "@/lib/actions/auth";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="luxury-hero hidden lg:flex flex-col justify-between p-12 text-white">
        <Link href="/" className="font-[family-name:var(--font-cormorant)] text-3xl">
          Umrahman
        </Link>
        <div>
          <p className="text-accent text-xs uppercase tracking-[0.2em]">Barakah Haramain</p>
          <h1 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl leading-tight">
            Kendalikan jaringan sales dari satu layar.
          </h1>
        </div>
        <p className="text-white/60 text-sm">Luxury travel · modern fintech dashboard</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Masuk</p>
          <h2 className="mt-2 text-2xl font-semibold">Selamat datang kembali</h2>
          <form action={action} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-muted">Email</label>
              <Input name="email" type="email" defaultValue="owner@barakah.id" required />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">Password</label>
              <Input name="password" type="password" defaultValue="Barakah123" required />
            </div>
            {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
            <Button className="w-full" disabled={pending} type="submit">
              {pending ? "Memeriksa…" : "Masuk"}
            </Button>
          </form>
          <div className="mt-8 rounded-2xl border border-line p-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Akun demo</p>
            <div className="mt-3 space-y-2 text-sm">
              {DEMO_ACCOUNTS.map((a) => (
                <div key={a.email} className="flex justify-between gap-3">
                  <span className="text-muted">{a.role}</span>
                  <span className="font-medium">{a.email}</span>
                </div>
              ))}
              <p className="pt-2 text-xs text-muted">Password semua akun: Barakah123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
