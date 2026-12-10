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
