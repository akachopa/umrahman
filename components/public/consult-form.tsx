"use client";

import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { publicConsult } from "@/lib/actions/public";
import { useActionState } from "react";

export function PublicConsultForm({
  agentId,
  tenantId,
  sourceId,
}: {
  agentId: string;
  tenantId: string;
  sourceId: string;
}) {
  const [state, action, pending] = useActionState(publicConsult, null);
  if (state?.ok) {
    return <p className="text-sm text-success">Terima kasih. Agen kami akan menghubungi Anda.</p>;
  }
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="agentId" value={agentId} />
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="sourceId" value={sourceId} />
      <Field label="Nama"><Input name="name" required /></Field>
      <Field label="Nomor HP / WhatsApp"><Input name="phone" required /></Field>
      <Field label="Kota"><Input name="city" /></Field>
      <Field label="Pesan"><Textarea name="notes" placeholder="Jadwal yang diinginkan, jumlah jamaah…" /></Field>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">Kirim konsultasi</Button>
    </form>
  );
}
