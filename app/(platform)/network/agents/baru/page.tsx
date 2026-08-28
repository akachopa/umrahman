import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Field, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createAgent } from "@/lib/actions/records";
import { AGENT_STATUS, AGENT_TIERS } from "@/lib/constants";
import { redirect } from "next/navigation";

export default async function NewAgentPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const branches = await prisma.branch.findMany({ where: tenantWhere(session) });
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Agen baru" />
      <form action={createAgent} className="card space-y-4 p-6">
        <Field label="Nama"><Input name="name" required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="HP"><Input name="phone" /></Field>
          <Field label="WhatsApp"><Input name="whatsapp" /></Field>
        </div>
        <Field label="Email"><Input name="email" type="email" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Provinsi"><Input name="province" /></Field>
          <Field label="Kota"><Input name="city" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude"><Input name="lat" /></Field>
          <Field label="Longitude"><Input name="lng" /></Field>
        </div>
        <Field label="Cabang">
          <Select name="branchId">
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <Select name="status">{AGENT_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</Select>
          </Field>
          <Field label="Tier">
            <Select name="tier">{AGENT_TIERS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</Select>
          </Field>
        </div>
        <Field label="Target sales (Rp)"><Input name="salesTarget" type="number" /></Field>
        <Button className="w-full" type="submit">Simpan</Button>
      </form>
    </div>
  );
}
