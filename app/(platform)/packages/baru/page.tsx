import { PageHeader } from "@/components/ui/page-header";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createPackage } from "@/lib/actions/records";
import { PACKAGE_STATUS } from "@/lib/constants";

export default function NewPackagePage() {
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Paket baru" />
      <form action={createPackage} className="card space-y-4 p-6">
        <Field label="Nama"><Input name="name" required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kode"><Input name="code" required /></Field>
          <Field label="Kategori"><Input name="category" defaultValue="reguler" /></Field>
        </div>
        <Field label="Harga"><Input name="price" type="number" required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Berangkat"><Input name="departureDate" type="date" /></Field>
          <Field label="Pulang"><Input name="returnDate" type="date" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Durasi (hari)"><Input name="duration" type="number" defaultValue="12" /></Field>
          <Field label="Kota berangkat"><Input name="departureCity" /></Field>
        </div>
        <Field label="Maskapai"><Input name="airline" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Hotel Madinah"><Input name="hotelMadinah" /></Field>
          <Field label="Hotel Makkah"><Input name="hotelMakkah" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kuota"><Input name="quota" type="number" defaultValue="45" /></Field>
          <Field label="Komisi agen"><Input name="commission" type="number" /></Field>
        </div>
        <Field label="Status">
          <Select name="status">{PACKAGE_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</Select>
        </Field>
        <Field label="Deskripsi"><Textarea name="description" /></Field>
        <Button className="w-full" type="submit">Simpan</Button>
      </form>
    </div>
  );
}
