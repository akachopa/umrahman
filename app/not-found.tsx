import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-bg px-6 text-center">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-accent">404</p>
        <h1 className="mt-3 text-3xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">Periksa tautan atau kembali ke beranda.</p>
        <Link href="/" className="mt-6 inline-block rounded-[10px] bg-primary px-4 py-2 text-sm text-white">
          Beranda
        </Link>
      </div>
    </div>
  );
}
