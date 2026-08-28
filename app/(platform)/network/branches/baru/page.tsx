import { PageHeader } from "@/components/ui/page-header";
import { Field, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createBranch } from "@/lib/actions/records";

export default function NewBranchPage() {
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Cabang baru" />
      <form action={createBranch} className="card space-y-4 p-6">
        <Field label="Nama cabang"><Input name="name" required /></Field>
        <Field label="Kode"><Input name="code" required placeholder="BGL" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Provinsi"><Input name="province" /></Field>
          <Field label="Kota"><Input name="city" /></Field>
        </div>
        <Field label="Alamat"><Input name="address" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude"><Input name="lat" /></Field>
          <Field label="Longitude"><Input name="lng" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Telepon"><Input name="phone" /></Field>
          <Field label="Email"><Input name="email" type="email" /></Field>
        </div>
        <Button className="w-full" type="submit">Simpan</Button>
      </form>
    </div>
  );
}
