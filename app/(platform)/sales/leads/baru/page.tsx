import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tenantWhere } from "@/lib/scope";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { createLead } from "@/lib/actions/records";
import { redirect } from "next/navigation";

export default async function NewLeadPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = tenantWhere(session);
  const [packages, sources, agents] = await Promise.all([
    prisma.package.findMany({ where: { ...tenant, status: { not: "closed" } } }),
    prisma.leadSource.findMany({ where: tenant }),
    prisma.agent.findMany({ where: { ...tenant, status: "active" }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Tambah Lead" subtitle="Cukup nama dan nomor HP untuk mulai." />
      <form action={createLead} className="card space-y-4 p-6">
        <Field label="Nama">
          <Input name="name" required placeholder="Nama calon jamaah" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nomor HP">
            <Input name="phone" required placeholder="08…" />
          </Field>
          <Field label="WhatsApp">
            <Input name="whatsapp" placeholder="Kosongkan jika sama" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kota">
            <Input name="city" />
          </Field>
          <Field label="Target berangkat">
            <Input name="targetDeparture" placeholder="2026-12" />
          </Field>
        </div>
        <Field label="Paket minat">
          <Select name="packageId">
            <option value="">Belum ditentukan</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        {session.role !== "agent" ? (
          <Field label="Agen">
            <Select name="agentId" defaultValue={session.agentId ?? ""}>
              <option value="">Pilih agen</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}
        <Field label="Sumber">
          <Select name="sourceId" defaultValue="src_manual">
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Catatan">
          <Textarea name="notes" rows={3} />
        </Field>
        <Button type="submit" className="w-full">
          Simpan Lead
        </Button>
      </form>
    </div>
  );
}
