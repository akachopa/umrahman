import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const STAGES = [
  { key: "new_lead", label: "Lead Baru", sort: 1, color: "#527C91" },
  { key: "contacted", label: "Dihubungi", sort: 2, color: "#527C91" },
  { key: "follow_up", label: "Follow Up", sort: 3, color: "#D8A03D" },
  { key: "interested", label: "Tertarik", sort: 4, color: "#C9A96E" },
  { key: "booking", label: "Booking", sort: 5, color: "#0E3B34" },
  { key: "dp", label: "DP", sort: 6, color: "#2E7D65" },
  { key: "paid", label: "Lunas", sort: 7, color: "#2E7D65" },
  { key: "ready_to_depart", label: "Siap Berangkat", sort: 8, color: "#0E3B34" },
  { key: "lost", label: "Lost", sort: 9, color: "#C85A54" },
];

const SOURCES = [
  { slug: "agent_referral", name: "Agent Referral" },
  { slug: "website", name: "Website" },
  { slug: "instagram", name: "Instagram" },
  { slug: "facebook", name: "Facebook" },
  { slug: "tiktok", name: "TikTok" },
  { slug: "whatsapp", name: "WhatsApp" },
  { slug: "event", name: "Event" },
  { slug: "walk_in", name: "Walk-in" },
  { slug: "jamaah_referral", name: "Referral Jamaah" },
  { slug: "manual", name: "Manual Entry" },
  { slug: "campaign", name: "Campaign" },
];

const FIRST = [
  "Ahmad", "Muhammad", "Abdul", "Fajar", "Rizki", "Hendra", "Budi", "Agus",
  "Yusuf", "Ibrahim", "Hasan", "Fauzan", "Rina", "Siti", "Nur", "Aisyah",
  "Fatimah", "Dewi", "Lestari", "Putri", "Wati", "Rahma", "Anisa", "Dian",
  "Andi", "Bayu", "Dimas", "Eko", "Farhan", "Gilang",
];
const LAST = [
  "Fauzan", "Rahman", "Santoso", "Wijaya", "Pratama", "Saputra", "Hidayat",
  "Nugroho", "Kurniawan", "Maulana", "Syafii", "Hakim", "Aziz", "Iskandar",
  "Nasution", "Siregar", "Lubis", "Harahap", "Putra", "Lestari",
];
const CITIES = [
  { city: "Bengkulu", province: "Bengkulu", lat: -3.8004, lng: 102.2655 },
  { city: "Argamakmur", province: "Bengkulu", lat: -3.442, lng: 102.191 },
  { city: "Manna", province: "Bengkulu", lat: -4.47, lng: 102.9 },
  { city: "Curup", province: "Bengkulu", lat: -3.47, lng: 102.52 },
  { city: "Palembang", province: "Sumatera Selatan", lat: -2.9761, lng: 104.7754 },
  { city: "Lubuklinggau", province: "Sumatera Selatan", lat: -3.296, lng: 102.861 },
  { city: "Prabumulih", province: "Sumatera Selatan", lat: -3.432, lng: 104.236 },
  { city: "Jakarta Selatan", province: "DKI Jakarta", lat: -6.2615, lng: 106.8106 },
  { city: "Bandar Lampung", province: "Lampung", lat: -5.429, lng: 105.262 },
  { city: "Jambi", province: "Jambi", lat: -1.61, lng: 103.613 },
];

function pick<T>(arr: T[], i: number) {
  return arr[i % arr.length];
}
function nameOf(i: number) {
  return `${pick(FIRST, i)} ${pick(LAST, i * 3 + 1)}`;
}
function phoneOf(i: number) {
  return `0812${String(8000000 + i).slice(-7)}`;
}
function daysAgo(n: number) {
  const d = new Date("2026-08-28T09:00:00.000Z");
  d.setDate(d.getDate() - n);
  return d;
}

async function main() {
  await prisma.referralVisit.deleteMany();
  await prisma.referralLink.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.salesTarget.deleteMany();
  await prisma.marketingContent.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.commissionSettlement.deleteMany();
  await prisma.commission.deleteMany();
  await prisma.agentCollection.deleteMany();
  await prisma.agentDeposit.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.jamaah.deleteMany();
  await prisma.leadTask.deleteMany();
  await prisma.leadActivity.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.leadSource.deleteMany();
  await prisma.pipelineStage.deleteMany();
  await prisma.package.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  const hash = await bcrypt.hash("Barakah123", 10);
  const avatar = (seed: string) =>
    `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0e3b34&textColor=c9a96e`;

  const tenant = await prisma.tenant.create({
    data: {
      id: "tenant_barakah",
      name: "Barakah Haramain",
      slug: "barakah",
      legalName: "PT Barakah Haramain Wisata",
      licenseNumber: "PPIU-1234/2024",
      address: "Jl. Sudirman No. 88, Kebayoran Baru",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      phone: "021-7890123",
      email: "hello@barakah.id",
      website: "https://barakah.id",
      bankName: "BSI",
      bankAccount: "7123456789",
      bankHolder: "PT Barakah Haramain Wisata",
      instagram: "@barakahharamain",
      facebook: "BarakahHaramain",
      tiktok: "@barakahharamain",
      whatsapp: "081211122233",
      plan: "enterprise",
      status: "active",
      maxBranches: 50,
      maxAgents: 2000,
    },
  });

  await prisma.tenant.create({
    data: {
      id: "tenant_nurul",
      name: "Nurul Haramain Travel",
      slug: "nurul",
      legalName: "PT Nurul Haramain",
      city: "Medan",
      province: "Sumatera Utara",
      plan: "starter",
      status: "trial",
      maxBranches: 1,
      maxAgents: 20,
    },
  });

  await prisma.user.create({
    data: {
      id: "user_super",
      name: "Platform Admin",
      email: "superadmin@umrahman.id",
      passwordHash: hash,
      role: "super_admin",
      avatar: avatar("Platform Admin"),
    },
  });

  const owner = await prisma.user.create({
    data: {
      id: "user_owner",
      tenantId: tenant.id,
      name: "H. Abdullah Malik",
      email: "owner@barakah.id",
      passwordHash: hash,
      role: "owner",
      phone: "081211100001",
      avatar: avatar("Abdullah Malik"),
    },
  });

  await prisma.user.create({
    data: {
      id: "user_admin",
      tenantId: tenant.id,
      name: "Sari Admin",
      email: "admin@barakah.id",
      passwordHash: hash,
      role: "admin",
      avatar: avatar("Sari Admin"),
    },
  });

  const mgrBengkulu = await prisma.user.create({
    data: {
      id: "user_mgr_bengkulu",
      tenantId: tenant.id,
      name: "Rina Branch",
      email: "manager.bengkulu@barakah.id",
      passwordHash: hash,
      role: "branch_manager",
      branchId: "branch_bengkulu",
      avatar: avatar("Rina Branch"),
    },
  });

  const mgrPalembang = await prisma.user.create({
    data: {
      id: "user_mgr_palembang",
      tenantId: tenant.id,
      name: "Fajar Cabang",
      email: "manager.palembang@barakah.id",
      passwordHash: hash,
      role: "branch_manager",
      branchId: "branch_palembang",
      avatar: avatar("Fajar Cabang"),
    },
  });

  await prisma.user.create({
    data: {
      id: "user_finance",
      tenantId: tenant.id,
      name: "Dewi Finance",
      email: "finance@barakah.id",
      passwordHash: hash,
      role: "finance",
      avatar: avatar("Dewi Finance"),
    },
  });

  await prisma.user.create({
    data: {
      id: "user_marketing",
      tenantId: tenant.id,
      name: "Nadia Marketing",
      email: "marketing@barakah.id",
      passwordHash: hash,
      role: "marketing",
      avatar: avatar("Nadia Marketing"),
    },
  });

  const pusat = await prisma.branch.create({
    data: {
      id: "branch_pusat",
      tenantId: tenant.id,
      name: "Kantor Pusat Jakarta",
      code: "JKT",
      address: "Jl. Sudirman No. 88",
      province: "DKI Jakarta",
      city: "Jakarta Selatan",
      lat: -6.224,
      lng: 106.81,
      managerId: owner.id,
      phone: "021-7890123",
      email: "pusat@barakah.id",
    },
  });

  const bengkulu = await prisma.branch.create({
    data: {
      id: "branch_bengkulu",
      tenantId: tenant.id,
      name: "Cabang Bengkulu",
      code: "BGL",
      address: "Jl. Pariwisata No. 12",
      province: "Bengkulu",
      city: "Bengkulu",
      lat: -3.8004,
      lng: 102.2655,
      managerId: mgrBengkulu.id,
      phone: "0736-220011",
      email: "bengkulu@barakah.id",
    },
  });

  const palembang = await prisma.branch.create({
    data: {
      id: "branch_palembang",
      tenantId: tenant.id,
      name: "Cabang Palembang",
      code: "PLG",
      address: "Jl. Jenderal Sudirman No. 45",
      province: "Sumatera Selatan",
      city: "Palembang",
      lat: -2.9761,
      lng: 104.7754,
      managerId: mgrPalembang.id,
      phone: "0711-330022",
      email: "palembang@barakah.id",
    },
  });

  const agentDefs = [
    { id: "agent_ahmad", code: "AGN9281", name: "Ahmad Fauzan", slug: "ahmad-fauzan", city: "Bengkulu", province: "Bengkulu", lat: -3.8004, lng: 102.2655, branchId: bengkulu.id, tier: "gold", target: 1000000000, email: "ahmad@barakah.id" },
    { id: "agent_rina", code: "AGN9282", name: "Rina Lestari", slug: "rina-lestari", city: "Bengkulu", province: "Bengkulu", lat: -3.792, lng: 102.271, branchId: bengkulu.id, tier: "gold", target: 800000000, email: "rina.agen@barakah.id" },
    { id: "agent_fajar", code: "AGN9283", name: "Fajar Maulana", slug: "fajar-maulana", city: "Argamakmur", province: "Bengkulu", lat: -3.442, lng: 102.191, branchId: bengkulu.id, tier: "silver", target: 500000000, email: "fajar.agen@barakah.id" },
    { id: "agent_siti", code: "AGN9284", name: "Siti Aisyah", slug: "siti-aisyah", city: "Manna", province: "Bengkulu", lat: -4.47, lng: 102.9, branchId: bengkulu.id, tier: "silver", target: 400000000, email: "siti@barakah.id" },
    { id: "agent_yusuf", code: "AGN9285", name: "Yusuf Hakim", slug: "yusuf-hakim", city: "Curup", province: "Bengkulu", lat: -3.47, lng: 102.52, branchId: bengkulu.id, tier: "starter", target: 250000000, email: "yusuf@barakah.id" },
    { id: "agent_putri", code: "AGN9286", name: "Putri Rahma", slug: "putri-rahma", city: "Palembang", province: "Sumatera Selatan", lat: -2.9761, lng: 104.7754, branchId: palembang.id, tier: "gold", target: 900000000, email: "putri@barakah.id" },
    { id: "agent_bayu", code: "AGN9287", name: "Bayu Pratama", slug: "bayu-pratama", city: "Palembang", province: "Sumatera Selatan", lat: -2.99, lng: 104.76, branchId: palembang.id, tier: "silver", target: 450000000, email: "bayu@barakah.id" },
    { id: "agent_nugroho", code: "AGN9288", name: "Andi Nugroho", slug: "andi-nugroho", city: "Lubuklinggau", province: "Sumatera Selatan", lat: -3.296, lng: 102.861, branchId: palembang.id, tier: "starter", target: 200000000, email: "andi@barakah.id" },
    { id: "agent_dewi", code: "AGN9289", name: "Dewi Sartika", slug: "dewi-sartika", city: "Prabumulih", province: "Sumatera Selatan", lat: -3.432, lng: 104.236, branchId: palembang.id, tier: "silver", target: 350000000, email: "dewi.agen@barakah.id" },
    { id: "agent_hasan", code: "AGN9290", name: "Hasan Basri", slug: "hasan-basri", city: "Jakarta Selatan", province: "DKI Jakarta", lat: -6.2615, lng: 106.8106, branchId: pusat.id, tier: "platinum", target: 1500000000, email: "hasan@barakah.id" },
    { id: "agent_anisa", code: "AGN9291", name: "Anisa Putri", slug: "anisa-putri", city: "Bandar Lampung", province: "Lampung", lat: -5.429, lng: 105.262, branchId: pusat.id, tier: "gold", target: 700000000, email: "anisa@barakah.id" },
    { id: "agent_ibrahim", code: "AGN9292", name: "Ibrahim Aziz", slug: "ibrahim-aziz", city: "Jambi", province: "Jambi", lat: -1.61, lng: 103.613, branchId: pusat.id, tier: "silver", target: 400000000, email: "ibrahim@barakah.id" },
    { id: "agent_candidate", code: "AGN9293", name: "Gilang Saputra", slug: "gilang-saputra", city: "Bengkulu", province: "Bengkulu", lat: -3.81, lng: 102.25, branchId: bengkulu.id, tier: "starter", target: 100000000, email: "gilang@barakah.id", status: "onboarding" },
    { id: "agent_inactive", code: "AGN9294", name: "Eko Wijaya", slug: "eko-wijaya", city: "Palembang", province: "Sumatera Selatan", lat: -2.95, lng: 104.78, branchId: palembang.id, tier: "starter", target: 0, email: "eko@barakah.id", status: "inactive" },
  ];

  for (const a of agentDefs) {
    const uid = `user_${a.id}`;
    await prisma.user.create({
      data: {
        id: uid,
        tenantId: tenant.id,
        name: a.name,
        email: a.email,
        passwordHash: hash,
        role: "agent",
        branchId: a.branchId,
        agentId: a.id,
        phone: phoneOf(Number(a.code.slice(-4))),
        avatar: avatar(a.name),
        status: a.status === "inactive" ? "inactive" : "active",
      },
    });
    await prisma.agent.create({
      data: {
        id: a.id,
        tenantId: tenant.id,
        userId: uid,
        agentCode: a.code,
        name: a.name,
        slug: a.slug,
        photo: avatar(a.name),
        nik: `1771${a.code.slice(-4)}0101010003`,
        phone: phoneOf(Number(a.code.slice(-4))),
        whatsapp: phoneOf(Number(a.code.slice(-4))),
        email: a.email,
        address: `Jl. Agent ${a.name}`,
        province: a.province,
        city: a.city,
        lat: a.lat,
        lng: a.lng,
        branchId: a.branchId,
        status: a.status ?? "active",
        tier: a.tier,
        salesTarget: a.target,
        bio: `Agen resmi ${tenant.name} untuk wilayah ${a.city}. Siap membantu konsultasi dan pendaftaran umrah.`,
        bankName: "BSI",
        bankAccount: `77${a.code.slice(-6)}`,
        bankHolder: a.name,
        joinedAt: daysAgo(200 - agentDefs.indexOf(a) * 10),
      },
    });
    await prisma.referralLink.create({
      data: {
        id: `ref_${a.id}`,
        tenantId: tenant.id,
        agentId: a.id,
        code: a.code,
        clicks: 40 + agentDefs.indexOf(a) * 12,
        visitors: 22 + agentDefs.indexOf(a) * 7,
      },
    });
  }

  const pkgImgs = [
    "https://images.unsplash.com/photo-1564769625905-50e93615e769?w=1200&q=80",
    "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=1200&q=80",
    "https://images.unsplash.com/photo-1519817650390-64a93db51149?w=1200&q=80",
    "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1200&q=80",
  ];

  const packages = await Promise.all([
    prisma.package.create({
      data: {
        id: "pkg_desember",
        tenantId: tenant.id,
        name: "Umrah Akhir Tahun 2026",
        code: "UMR-DEC-26",
        category: "reguler",
        image: pkgImgs[0],
        description: "Paket umrah 12 hari dengan hotel dekat Masjidil Haram. Cocok untuk keluarga.",
        price: 32900000,
        departureDate: new Date("2026-12-18"),
        returnDate: new Date("2026-12-29"),
        duration: 12,
        departureCity: "Jakarta",
        airline: "Saudia",
        hotelMadinah: "Anwar Al Madinah Movenpick",
        hotelMakkah: "Swissotel Makkah",
        itinerary: "Jakarta - Madinah - Makkah - Jakarta",
        quota: 45,
        bookedSeats: 37,
        commission: 1500000,
        promo: "Early bird hemat 1 juta",
        status: "nearly_full",
      },
    }),
    prisma.package.create({
      data: {
        id: "pkg_november",
        tenantId: tenant.id,
        name: "Umrah November Promo",
        code: "UMR-NOV-26",
        category: "promo",
        image: pkgImgs[1],
        description: "Promo November mulai Rp29,9 juta. Seat terbatas.",
        price: 29900000,
        departureDate: new Date("2026-11-10"),
        returnDate: new Date("2026-11-19"),
        duration: 9,
        departureCity: "Jakarta",
        airline: "Garuda Indonesia",
        hotelMadinah: "Al Aqeeq Madinah",
        hotelMakkah: "Hilton Suites Makkah",
        quota: 40,
        bookedSeats: 22,
        commission: 1200000,
        promo: "Mulai Rp29,9 Juta",
        status: "published",
      },
    }),
    prisma.package.create({
      data: {
        id: "pkg_ramadan",
        tenantId: tenant.id,
        name: "Umrah Ramadan 2027",
        code: "UMR-RAM-27",
        category: "ramadan",
        image: pkgImgs[2],
        description: "Ibadah umrah di bulan suci Ramadan. Kuota sangat terbatas.",
        price: 45900000,
        departureDate: new Date("2027-02-28"),
        returnDate: new Date("2027-03-14"),
        duration: 14,
        departureCity: "Jakarta",
        airline: "Saudia",
        hotelMadinah: "Pullman Zamzam Madinah",
        hotelMakkah: "Fairmont Makkah",
        quota: 30,
        bookedSeats: 8,
        commission: 2000000,
        status: "published",
      },
    }),
    prisma.package.create({
      data: {
        id: "pkg_vip",
        tenantId: tenant.id,
        name: "Umrah VIP Fullboard",
        code: "UMR-VIP-26",
        category: "vip",
        image: pkgImgs[3],
        description: "Layanan VIP, hotel bintang 5 walking distance, mutawwif pribadi.",
        price: 58900000,
        departureDate: new Date("2026-10-05"),
        returnDate: new Date("2026-10-16"),
        duration: 12,
        departureCity: "Jakarta",
        airline: "Emirates",
        hotelMadinah: "The Oberoi Madinah",
        hotelMakkah: "Raffles Makkah Palace",
        quota: 20,
        bookedSeats: 11,
        commission: 2500000,
        status: "published",
      },
    }),
    prisma.package.create({
      data: {
        id: "pkg_hemat",
        tenantId: tenant.id,
        name: "Umrah Hemat September",
        code: "UMR-SEP-26",
        category: "hemat",
        image: pkgImgs[0],
        description: "Paket hemat 9 hari untuk jamaah yang ingin segera berangkat.",
        price: 27500000,
        departureDate: new Date("2026-09-15"),
        returnDate: new Date("2026-09-23"),
        duration: 9,
        departureCity: "Palembang",
        airline: "Lion Air",
        hotelMadinah: "Al Eiman Royal",
        hotelMakkah: "Ajyad Makkah",
        quota: 50,
        bookedSeats: 50,
        commission: 900000,
        status: "sold_out",
      },
    }),
    prisma.package.create({
      data: {
        id: "pkg_keluarga",
        tenantId: tenant.id,
        name: "Umrah Keluarga Oktober",
        code: "UMR-FAM-26",
        category: "keluarga",
        image: pkgImgs[1],
        description: "Dirancang untuk keluarga, termasuk fasilitas anak.",
        price: 31500000,
        departureDate: new Date("2026-10-20"),
        returnDate: new Date("2026-10-31"),
        duration: 12,
        departureCity: "Jakarta",
        airline: "Saudia",
        hotelMadinah: "Madinah Hilton",
        hotelMakkah: "Makkah Hotel",
        quota: 40,
        bookedSeats: 18,
        commission: 1400000,
        status: "published",
      },
    }),
  ]);

  for (const s of STAGES) {
    await prisma.pipelineStage.create({
      data: { id: `stage_${s.key}`, tenantId: tenant.id, ...s },
    });
  }
  const sources = [];
  for (const s of SOURCES) {
    sources.push(
      await prisma.leadSource.create({
        data: { id: `src_${s.slug}`, tenantId: tenant.id, ...s },
      })
    );
  }

  const activeAgents = agentDefs.filter((a) => !a.status || a.status === "active");
  const pkgIds = packages.map((p) => p.id);
  const stageKeys = ["new_lead", "contacted", "follow_up", "interested", "booking", "dp", "paid", "ready_to_depart", "lost"];

  const leads = [];
  for (let i = 0; i < 96; i++) {
    const agent = pick(activeAgents, i);
    const loc = pick(CITIES, i);
    const status = pick(stageKeys, i * 2);
    const src = pick(sources, i);
    const pkg = pick(packages, i);
    const created = daysAgo((i % 50) + 1);
    const lead = await prisma.lead.create({
      data: {
        id: `lead_${i + 1}`,
        tenantId: tenant.id,
        name: nameOf(i + 11),
        phone: phoneOf(i + 200),
        whatsapp: phoneOf(i + 200),
        email: `lead${i + 1}@mail.id`,
        city: loc.city,
        province: loc.province,
        packageId: pkg.id,
        budget: pkg.price,
        targetDeparture: pkg.departureDate ? pkg.departureDate.toISOString().slice(0, 7) : "2026-12",
        sourceId: src.id,
        agentId: agent.id,
        branchId: agent.branchId,
        status,
        notes: i % 5 === 0 ? "Menunggu diskusi keluarga." : null,
        lastContactAt: daysAgo(i % 7),
        createdAt: created,
      },
    });
    leads.push(lead);
    await prisma.leadActivity.create({
      data: {
        id: `act_c_${i + 1}`,
        tenantId: tenant.id,
        leadId: lead.id,
        type: "created",
        title: "Lead dibuat dari " + src.name,
        userName: agent.name,
        createdAt: created,
      },
    });
    if (status !== "new_lead") {
      await prisma.leadActivity.create({
        data: {
          id: `act_wa_${i + 1}`,
          tenantId: tenant.id,
          leadId: lead.id,
          type: "whatsapp",
          title: "WhatsApp dihubungi",
          note: "Perkenalan paket dan jadwal keberangkatan.",
          userName: agent.name,
          createdAt: new Date(created.getTime() + 36e5 * 8),
        },
      });
    }
    if (i % 4 === 0 && ["new_lead", "contacted", "follow_up", "interested"].includes(status)) {
      await prisma.leadTask.create({
        data: {
          id: `task_${i + 1}`,
          tenantId: tenant.id,
          leadId: lead.id,
          title: `Follow-up ${lead.name}`,
          type: "whatsapp",
          dueAt: i % 8 === 0 ? daysAgo(-1) : daysAgo(i % 3 === 0 ? 0 : -2),
          status: "open",
          note: "Interest: " + pkg.name,
        },
      });
    }
  }

  const methods = ["va", "qris", "bank_transfer", "cash_agent", "cash_branch", "cash_office"];
  let invoiceSeq = 900;
  let bookingCount = 0;

  const convertible = leads.filter((l) =>
    ["booking", "dp", "paid", "ready_to_depart"].includes(l.status)
  );

  for (let i = 0; i < convertible.length; i++) {
    const lead = convertible[i];
    const pkg = packages.find((p) => p.id === lead.packageId) ?? packages[0];
    const agent = activeAgents.find((a) => a.id === lead.agentId) ?? activeAgents[0];
    const loc = pick(CITIES, i);
    const jamaah = await prisma.jamaah.create({
      data: {
        id: `jam_${i + 1}`,
        tenantId: tenant.id,
        fullName: lead.name,
        nik: `3275${String(100000000000 + i).slice(-12)}`.slice(0, 16),
        passport: `A${String(3000000 + i)}`,
        birthPlace: loc.city,
        birthDate: new Date(1985 + (i % 20), i % 12, (i % 27) + 1),
        gender: i % 3 === 0 ? "P" : "L",
        address: `Jl. Jamaah No. ${i + 1}`,
        city: lead.city,
        province: lead.province,
        phone: lead.phone,
        email: lead.email,
        emergencyName: nameOf(i + 80),
        emergencyPhone: phoneOf(i + 400),
        agentId: lead.agentId,
        branchId: lead.branchId,
      },
    });

    const payStatus =
      lead.status === "booking" ? "unpaid" : lead.status === "dp" ? "partial" : "paid";
    const bookingDate = new Date(lead.createdAt.getTime() + 864e5 * 3);
    const booking = await prisma.booking.create({
      data: {
        id: `bkg_${i + 1}`,
        tenantId: tenant.id,
        bookingCode: `BKG-26-${String(1000 + i)}`,
        leadId: lead.id,
        jamaahId: jamaah.id,
        packageId: pkg.id,
        agentId: lead.agentId,
        branchId: lead.branchId,
        price: pkg.price,
        discount: i % 7 === 0 ? 1000000 : 0,
        commission: pkg.commission,
        paymentStatus: payStatus,
        bookingDate,
        status: "active",
      },
    });
    bookingCount += 1;

    const total = booking.price - booking.discount;
    const dpAmt = 10000000;
    const rest = total - dpAmt;
    invoiceSeq += 1;
    const invNo = `INV-TRV-2026-${String(invoiceSeq).padStart(6, "0")}`;
    const paidAmount = payStatus === "paid" ? total : payStatus === "partial" ? dpAmt : 0;
    const invoice = await prisma.invoice.create({
      data: {
        id: `inv_${i + 1}`,
        tenantId: tenant.id,
        invoiceNo: invNo,
        bookingId: booking.id,
        total,
        paidAmount,
        dueDate: new Date(bookingDate.getTime() + 864e5 * 45),
        status: payStatus === "paid" ? "paid" : payStatus === "partial" ? "partial" : i % 9 === 0 ? "overdue" : "unpaid",
      },
    });
    await prisma.invoiceItem.createMany({
      data: [
        { id: `item_${i}_dp`, invoiceId: invoice.id, label: "DP", amount: dpAmt, status: paidAmount >= dpAmt ? "paid" : "unpaid", sort: 1 },
        { id: `item_${i}_c1`, invoiceId: invoice.id, label: "Cicilan 1", amount: Math.round(rest / 3), status: payStatus === "paid" ? "paid" : "unpaid", sort: 2 },
        { id: `item_${i}_c2`, invoiceId: invoice.id, label: "Cicilan 2", amount: Math.round(rest / 3), status: payStatus === "paid" ? "paid" : "unpaid", sort: 3 },
        { id: `item_${i}_lunas`, invoiceId: invoice.id, label: "Pelunasan", amount: rest - 2 * Math.round(rest / 3), status: payStatus === "paid" ? "paid" : "unpaid", sort: 4 },
      ],
    });

    if (paidAmount > 0) {
      const method = pick(methods, i);
      const paidAt = new Date(bookingDate.getTime() + 864e5 * (1 + (i % 4)));
      const payment = await prisma.payment.create({
        data: {
          id: `pay_${i + 1}`,
          tenantId: tenant.id,
          invoiceId: invoice.id,
          amount: paidAmount,
          method,
          status: "verified",
          paidAt,
          receivedBy: method === "cash_agent" ? agent.name : "Kantor",
          verifiedBy: "Dewi Finance",
          notes: method === "cash_agent" ? "Diterima tunai oleh agen" : "Pembayaran langsung",
        },
      });

      if (method === "cash_agent") {
        const age = i % 5;
        const collectedAt = daysAgo(age === 0 ? 5 : age === 1 ? 4 : age);
        const stillHold = i % 3 !== 0;
        await prisma.agentCollection.create({
          data: {
            id: `col_${i + 1}`,
            tenantId: tenant.id,
            agentId: agent.id,
            paymentId: payment.id,
            amount: paidAmount > 17500000 ? 17500000 : paidAmount,
            collectedAt,
            status: stillHold ? "received_by_agent" : "deposited",
            notes: "Setoran jamaah via agen",
          },
        });
      }

      await prisma.commission.create({
        data: {
          id: `com_${i + 1}`,
          tenantId: tenant.id,
          agentId: agent.id,
          bookingId: booking.id,
          amount: pkg.commission,
          status: payStatus === "paid" ? (i % 4 === 0 ? "paid" : "available") : "pending",
          note: `Komisi ${pkg.name}`,
          paidAt: payStatus === "paid" && i % 4 === 0 ? daysAgo(3) : null,
        },
      });
    } else {
      await prisma.commission.create({
        data: {
          id: `com_${i + 1}`,
          tenantId: tenant.id,
          agentId: agent.id,
          bookingId: booking.id,
          amount: pkg.commission,
          status: "estimated",
        },
      });
    }

    await prisma.leadActivity.create({
      data: {
        id: `act_bkg_${i + 1}`,
        tenantId: tenant.id,
        leadId: lead.id,
        type: "booking",
        title: "Booking dibuat " + booking.bookingCode,
        userName: agent.name,
        createdAt: bookingDate,
      },
    });
  }

  const outstandingCols = await prisma.agentCollection.findMany({
    where: { tenantId: tenant.id, status: "received_by_agent" },
  });
  const byAgent: Record<string, { amount: number; ids: string[] }> = {};
  for (const c of outstandingCols) {
    byAgent[c.agentId] ??= { amount: 0, ids: [] };
    byAgent[c.agentId].amount += c.amount;
    byAgent[c.agentId].ids.push(c.id);
  }
  let d = 0;
  for (const [agentId, info] of Object.entries(byAgent)) {
    if (d % 2 === 0 && info.amount > 0) {
      const dep = await prisma.agentDeposit.create({
        data: {
          id: `dep_${d + 1}`,
          tenantId: tenant.id,
          agentId,
          amount: Math.round(info.amount / 2),
          bank: "BSI",
          depositedAt: daysAgo(1),
          status: d % 4 === 0 ? "verified" : "pending",
          verifiedBy: d % 4 === 0 ? "Dewi Finance" : null,
          verifiedAt: d % 4 === 0 ? daysAgo(0) : null,
          notes: "Setoran sebagian koleksi jamaah",
        },
      });
      if (dep.status === "verified") {
        await prisma.agentCollection.update({
          where: { id: info.ids[0] },
          data: { status: "deposited", depositId: dep.id },
        });
      }
    }
    d++;
  }

  await prisma.campaign.createMany({
    data: [
      {
        id: "camp_1",
        tenantId: tenant.id,
        name: "Umrah Akhir Tahun",
        packageId: "pkg_desember",
        startAt: new Date("2026-07-01"),
        endAt: new Date("2026-12-01"),
        status: "active",
        description: "Campaign nasional untuk keberangkatan Desember.",
      },
      {
        id: "camp_2",
        tenantId: tenant.id,
        name: "Promo November",
        packageId: "pkg_november",
        startAt: new Date("2026-08-01"),
        endAt: new Date("2026-11-01"),
        status: "active",
        description: "Push paket hemat November.",
      },
    ],
  });

  await prisma.marketingContent.createMany({
    data: [
      {
        id: "mc_1",
        tenantId: tenant.id,
        title: "Poster Umrah November",
        type: "poster",
        caption: "UMRAH NOVEMBER 2026\nMulai Rp29,9 Juta",
        image: pkgImgs[1],
        body: "Informasi: {agent_name}\nAgen Resmi {travel_name}\n{whatsapp}",
      },
      {
        id: "mc_2",
        tenantId: tenant.id,
        title: "Caption WhatsApp Follow-up",
        type: "whatsapp",
        body: "Assalamualaikum {jamaah}, saya {agent_name} dari {travel_name}. Apakah Bapak/Ibu masih berkenan diskusi paket {package}?",
      },
      {
        id: "mc_3",
        tenantId: tenant.id,
        title: "Flyer QR Agen",
        type: "flyer",
        caption: "Scan untuk konsultasi umrah resmi",
        body: "Gunakan QR pribadi agen.",
      },
      {
        id: "mc_4",
        tenantId: tenant.id,
        title: "Reels Teaser Desember",
        type: "reels",
        caption: "Seat Desember hampir penuh — 82% terisi.",
      },
    ],
  });

  await prisma.salesTarget.createMany({
    data: [
      { id: "st_travel", tenantId: tenant.id, scope: "travel", period: "2026-08", leads: 120, bookings: 40, jamaah: 40, revenue: 1000000000 },
      { id: "st_bgl", tenantId: tenant.id, scope: "branch", branchId: bengkulu.id, period: "2026-08", leads: 50, bookings: 18, jamaah: 18, revenue: 400000000 },
      { id: "st_plg", tenantId: tenant.id, scope: "branch", branchId: palembang.id, period: "2026-08", leads: 40, bookings: 12, jamaah: 12, revenue: 300000000 },
      { id: "st_ahmad", tenantId: tenant.id, scope: "agent", agentId: "agent_ahmad", period: "2026-08", leads: 20, bookings: 6, jamaah: 6, revenue: 128500000 },
    ],
  });

  await prisma.notification.createMany({
    data: [
      { id: "n1", tenantId: tenant.id, userId: owner.id, title: "Outstanding agen", body: "Beberapa agen masih memegang dana jamaah lebih dari 3 hari.", type: "outstanding", href: "/finance/outstanding" },
      { id: "n2", tenantId: tenant.id, userId: owner.id, title: "Kuota Desember", body: "Umrah Desember sudah 82% terisi.", type: "package", href: "/packages/pkg_desember" },
      { id: "n3", tenantId: tenant.id, userId: "user_agent_ahmad", title: "Follow-up jatuh tempo", body: "Ada jamaah yang perlu dihubungi hari ini.", type: "follow_up", href: "/sales/leads" },
      { id: "n4", tenantId: tenant.id, userId: "user_finance", title: "Deposit menunggu verifikasi", body: "Ada setoran agen yang menunggu verifikasi.", type: "deposit", href: "/finance/deposits" },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      { id: "al1", tenantId: tenant.id, userId: "user_finance", action: "payment.verify", entity: "payment", entityId: "pay_1", detail: "Finance Admin memverifikasi pembayaran" },
      { id: "al2", tenantId: tenant.id, userId: "user_agent_ahmad", action: "lead.create", entity: "lead", entityId: "lead_1", detail: "Ahmad Fauzan membuat lead baru" },
      { id: "al3", tenantId: tenant.id, userId: owner.id, action: "login", entity: "user", entityId: owner.id, detail: "Owner login" },
    ],
  });

  for (const a of activeAgents.slice(0, 8)) {
    await prisma.referralVisit.createMany({
      data: Array.from({ length: 8 }, (_, i) => ({
        id: `rv_${a.id}_${i}`,
        tenantId: tenant.id,
        referralId: `ref_${a.id}`,
        createdAt: daysAgo(i),
      })),
    });
  }

  await prisma.setting.createMany({
    data: [
      { tenantId: tenant.id, key: "followup_hours", value: "48" },
      { tenantId: tenant.id, key: "outstanding_overdue_days", value: "3" },
    ],
  });

  console.log("Seeded Barakah Haramain", { leads: leads.length, bookings: bookingCount });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
