export interface HeroBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTo: string;
}

export interface HeroEvents {
  id: string;
  day: string;
  month: string;
  title: string;
  description: string;
}

export interface QuickLinkItem {
  id: string;
  icon: 'promotion' | 'training' | 'pension' | 'simpeg' | 'document' | 'complaint';
  title: string;
  description: string;
  href: string;
  external?: boolean;
}

export interface AgendaItem {
  id: string;
  title: string;
  date: string;
}

export interface AsnStat {
  id: string;
  icon: 'total' | 'pns' | 'pppk' | 'index';
  label: string;
  value: string;
}

export const Months = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC"
]

export const FullMonths = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember"
];

export interface RelatedLink {
  id: string;
  label: string;
  sublabel: string;
  href: string;
}

export const heroBanners: HeroBanner[] = [
  {
    id: 'event-1',
    badge: 'AGENDA PENTING',
    title: 'Sosialisasi Manajemen Talenta & Sistem Merit ASN 2026',
    subtitle:
      'Peningkatan kompetensi dan pemetaan talenta Aparatur Sipil Negara di lingkungan Pemerintah Kota Sukabumi.',
    ctaLabel: 'Lihat Selengkapnya',
    ctaTo: '/articles',
  },
  {
    id: 'event-2',
    badge: 'LAYANAN DIGITAL',
    title: 'Transformasi Layanan Kepegawaian Terpadu Berbasis SIMPEG',
    subtitle:
      'Kemudahan akses kenaikan pangkat, mutasi, cuti, dan layanan pensiun ASN secara transparan dan akuntabel.',
    ctaLabel: 'Akses Layanan',
    ctaTo: '/articles/https-genius-com-z-san-z-and-hoyo-mix-prophecy-lyrics',
  },
  {
    id: 'event-3',
    badge: 'PENGUMUMAN',
    title: 'Pelaksanaan Bimtek Peningkatan Kompetensi Teknis ASN',
    subtitle:
      'Jadwal dan panduan pendaftaran bimbingan teknis bagi seluruh perangkat daerah Kota Sukabumi.',
    ctaLabel: 'Baca Pengumuman',
    ctaTo: '/articles/pengumuman-cpns-2027',
  },
  {
    id: 'event-4',
    badge: 'REGULASI',
    title: 'Pemutakhiran Data Mandiri & Dokumen Regulasi Kepegawaian',
    subtitle:
      'Unduh pedoman terbaru, SOP layanan kepegawaian, dan formulir administrasi ASN secara daring.',
    ctaLabel: 'Lihat Regulasi',
    ctaTo: '/about',
  },
  {
    id: 'event-5',
    badge: 'PENGADUAN PUBLIK',
    title: 'Layanan Konsultasi & Pengaduan Terintegrasi SP4N-LAPOR!',
    subtitle:
      'Sampaikan aspirasi, konsultasi kepegawaian, maupun laporan layanan publik secara resmi dan terpantau.',
    ctaLabel: 'Hubungi Kami',
    ctaTo: '/about',
  },
];

export const heroEvents: HeroEvents[] = [
  {
    id: 'ev-1',
    day: '14',
    month: 'DES',
    title: 'Pemutakhiran Data SIMPEG',
    description:
      'Batas akhir verifikasi berkas kenaikan pangkat periode reguler seluruh OPD Kota Sukabumi.',
  },
  {
    id: 'ev-2',
    day: '18',
    month: 'DES',
    title: 'Bimtek Kompetensi ASN',
    description:
      'Pelatihan peningkatan kompetensi manajerial dan sosio-kultural di Aula BKPSDM.',
  },
  {
    id: 'ev-3',
    day: '22',
    month: 'DES',
    title: 'Sosialisasi Manajemen Talenta',
    description:
      'Paparan hasil pemetaan indeks profesionalitas ASN bersama tim asesor kepegawaian.',
  },
  {
    id: 'ev-4',
    day: '28',
    month: 'DES',
    title: 'Evaluasi Layanan Cuti & Pensiun',
    description:
      'Rapat koordinasi percepatan layanan administrasi pensiun dan cuti ASN triwulan IV.',
  },
];

export const quickLinks: QuickLinkItem[] = [
  {
    id: 'kenaikan-pangkat',
    icon: 'promotion',
    title: 'Kenaikan Pangkat & Mutasi',
    description: 'Layanan kenaikan pangkat otomatis, berkala, dan mutasi ASN.',
    href: '/articles/https-genius-com-z-san-z-and-hoyo-mix-prophecy-lyrics',
  },
  {
    id: 'pengembangan-kompetensi',
    icon: 'training',
    title: 'Pengembangan Kompetensi & Diklat',
    description: 'Program pengembangan kompetensi, pelatihan, dan diklat ASN.',
    href: '/articles',
  },
  {
    id: 'pensiun-cuti',
    icon: 'pension',
    title: 'Layanan Pensiun & Cuti ASN',
    description: 'Pengurusan administrasi pensiun, karis/karsu, dan cuti ASN.',
    href: '/about',
  },
  {
    id: 'simpeg',
    icon: 'simpeg',
    title: 'Sistem Informasi Kepegawaian (SIMPEG)',
    description: 'Portal data induk dan layanan kepegawaian terintegrasi (SIMPEG).',
    href: 'https://bkpsdm.sukabumikota.go.id',
    external: true,
  },
  {
    id: 'dokumen-regulasi',
    icon: 'document',
    title: 'Dokumen & Regulasi PDF',
    description: 'Kumpulan dokumen resmi, pengumuman, SOP, dan regulasi PDF.',
    href: 'https://opendata.sukabumikota.go.id/organisasi/badan_kepegawaian_dan_pengembangan_sumber_daya_manusia_kota_s',
    external: true,
  },
  {
    id: 'pengaduan-konsultasi',
    icon: 'complaint',
    title: 'Pengaduan & Konsultasi (SP4N-LAPOR!)',
    description: 'Layanan pengaduan publik dan konsultasi kepegawaian SP4N-LAPOR!.',
    href: 'https://www.lapor.go.id',
    external: true,
  },
];

export const agendaItems: AgendaItem[] = [
  {
    id:'ag-01',
    title:'CASN',
    date:'14 Desember 2026'
  }
];

export const asnStats: AsnStat[] = [
  { id: 'total-asn', icon: 'total', label: 'TOTAL ASN', value: '8.420' },
  { id: 'pns', icon: 'pns', label: 'PNS', value: '5.112' },
  { id: 'pppk', icon: 'pppk', label: 'PPPK', value: '3.308' },
  {
    id: 'indeks-prof',
    icon: 'index',
    label: 'INDEKS PROFESIONALITAS',
    value: '82.5%',
  },
];

export const relatedLinks: RelatedLink[] = [
  {
    id: 'bkn',
    label: 'BKN',
    sublabel: 'Badan Kepegawaian Negara',
    href: 'https://www.bkn.go.id',
  },
  {
    id: 'kemenpanrb',
    label: 'KemenPANRB',
    sublabel: 'Kementerian PANRB',
    href: 'https://www.menpan.go.id',
  },
  {
    id: 'lan-ri',
    label: 'LAN RI',
    sublabel: 'Lembaga Administrasi Negara',
    href: 'https://lan.go.id',
  },
  {
    id: 'pemda',
    label: 'Pemda',
    sublabel: 'Pemkot Sukabumi',
    href: 'https://portal.sukabumikota.go.id',
  },
  {
    id: 'lapor',
    label: 'SP4N-LAPOR!',
    sublabel: 'Layanan Aspirasi & Pengaduan',
    href: 'https://www.lapor.go.id',
  },
];
