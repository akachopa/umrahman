import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, LineChart, Shield, Sparkles, Users, Wallet } from "lucide-react";

const nav = [
  { href: "#platform", label: "Platform" },
  { href: "#network", label: "Jaringan" },
  { href: "#harga", label: "Harga" },
  { href: "#faq", label: "FAQ" },
];

export default function LandingPage() {
  return (
    <div className="bg-[#F7F8F6] text-ink">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E3B34]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="text-white">
            <span className="font-[family-name:var(--font-cormorant)] text-2xl">Umrahman</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-white/80 md:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-accent">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-white/80 hover:text-white">
              Masuk
            </Link>
            <Link
              href="/login"
              className="rounded-[10px] bg-accent px-4 py-2 text-sm font-medium text-primary"
            >
              Coba Demo
            </Link>
          </div>
        </div>
      </header>

      <section className="luxury-hero text-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-accent">Sales Network OS</p>
            <h1 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl leading-[1.1] md:text-6xl">
              Mesin penjualan travel umrah yang terkendali.
            </h1>
            <p className="mt-5 max-w-lg text-base text-white/75">
              Kelola jaringan agen, pipeline jamaah, pembayaran, setoran, dan komisi dalam satu platform
              premium — visibilitas penuh untuk owner, kecepatan untuk agen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="inline-flex items-center gap-2 rounded-[10px] bg-accent px-5 py-3 text-sm font-semibold text-primary">
                Mulai trial <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#platform" className="inline-flex items-center gap-2 rounded-[10px] border border-white/20 px-5 py-3 text-sm">
                Lihat platform
              </a>
            </div>
          </div>
          <div className="rounded-[20px] border border-white/10 bg-white/5 p-5 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.16em] text-accent">Owner live view</p>
            <p className="mt-4 text-sm text-white/60">Revenue</p>
            <p className="text-4xl font-semibold">Rp4,82 M</p>
            <p className="mt-1 text-sm text-accent">↑ 18,4% vs bulan lalu</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                ["Jamaah", "186"],
                ["Agen aktif", "128"],
                ["Conversion", "24%"],
                ["Outstanding", "Rp328 jt"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-black/20 p-4">
                  <p className="text-[11px] text-white/50">{k}</p>
                  <p className="mt-1 text-xl font-semibold">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Problem</p>
        <h2 className="mt-3 max-w-2xl font-[family-name:var(--font-cormorant)] text-4xl">
          Owner masih bergantung pada laporan manual cabang dan agen.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            "Dana jamaah tertahan di agen tanpa aging yang jelas.",
            "Lead hilang karena follow-up tidak terdokumentasi.",
            "Performa cabang dan agen tidak terlihat real-time.",
          ].map((t) => (
            <div key={t} className="card p-6 text-sm text-muted">
              {t}
            </div>
          ))}
        </div>
      </section>

      <section id="platform" className="mx-auto max-w-6xl px-5 pb-20">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Solution</p>
        <h2 className="mt-3 font-[family-name:var(--font-cormorant)] text-4xl">
          Satu sistem untuk memperbesar dan mengendalikan penjualan.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Users, t: "Agent Network", d: "Cabang, agen, peta, tier, dan microsite." },
            { icon: Sparkles, t: "CRM Pipeline", d: "Lead sampai lunas, follow-up, timeline." },
            { icon: Wallet, t: "Payment Control", d: "Invoice, cicilan, setoran, outstanding." },
            { icon: LineChart, t: "Owner Analytics", d: "Revenue, conversion, wilayah potensial." },
          ].map((x) => (
            <div key={x.t} className="card p-6">
              <x.icon className="h-5 w-5 text-accent" />
              <p className="mt-4 font-semibold">{x.t}</p>
              <p className="mt-1 text-sm text-muted">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="network" className="bg-primary text-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-[family-name:var(--font-cormorant)] text-4xl">Sales network yang terukur</h2>
          <p className="mt-3 max-w-xl text-white/70">
            Pusat, cabang, dan agen dalam satu hierarki. Setiap agen punya QR, referral, dan halaman publik.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["Payment Control", "Jamaah bayar langsung ke travel. Uang tidak perlu berhenti di agen."],
              ["Agent CRM", "Tambah lead 15 detik. Share paket 2 klik. Invoice 3 langkah."],
              ["Marketing Engine", "Referral, microsite, campaign, dan lead source yang terlacak."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="font-semibold">{t}</p>
                <p className="mt-2 text-sm text-white/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20" id="harga">
        <h2 className="font-[family-name:var(--font-cormorant)] text-4xl">Paket berlangganan</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { name: "Starter", price: "Gratis trial", items: ["1 cabang", "20 agen", "CRM dasar", "Paket & invoice"] },
            { name: "Growth", price: "Untuk scale-up", items: ["5 cabang", "200 agen", "Payment & komisi", "Analytics"] },
            { name: "Enterprise", price: "Custom", items: ["Unlimited", "Custom domain", "API", "Priority support"] },
          ].map((p, i) => (
            <div key={p.name} className={`card p-6 ${i === 1 ? "ring-1 ring-accent" : ""}`}>
              <p className="text-sm text-muted">{p.name}</p>
              <p className="mt-2 text-2xl font-semibold">{p.price}</p>
              <ul className="mt-5 space-y-2 text-sm">
                {p.items.map((it) => (
                  <li key={it} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success" /> {it}
                  </li>
                ))}
              </ul>
              <Link href="/login" className="mt-6 inline-flex rounded-[10px] bg-primary px-4 py-2 text-sm text-white">
                Pilih {p.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 pb-24">
        <h2 className="font-[family-name:var(--font-cormorant)] text-4xl">FAQ</h2>
        {[
          ["Apakah data antar travel terpisah?", "Ya. Setiap travel adalah tenant tersendiri. Query selalu di-scope tenant_id."],
          ["Apakah agen bisa menerima tunai?", "Bisa. Sistem mencatat koleksi agen, aging, dan setoran sampai outstanding nol."],
          ["Apakah ada microsite agen?", "Setiap agen mendapat halaman publik, QR, dan tautan referral unik."],
        ].map(([q, a]) => (
          <div key={q} className="mt-6 border-b border-line pb-6">
            <p className="font-medium">{q}</p>
            <p className="mt-2 text-sm text-muted">{a}</p>
          </div>
        ))}
      </section>

      <section className="bg-primary py-16 text-center text-white">
        <Globe2 className="mx-auto h-6 w-6 text-accent" />
        <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-4xl">Siap memperbesar mesin penjualan?</h2>
        <p className="mx-auto mt-3 max-w-lg text-white/70">
          Masuk ke demo Barakah Haramain dan lihat dashboard owner, cabang, dan agen.
        </p>
        <Link href="/login" className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-accent px-5 py-3 text-sm font-semibold text-primary">
          Masuk demo <Shield className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-muted">
        Umrahman · Sales Network Operating System
      </footer>
    </div>
  );
}
