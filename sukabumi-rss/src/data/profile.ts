export const profile = {
  name: 'BKPSDM Kota Sukabumi',
  fullName:
    'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia Kota Sukabumi',
  tagline: 'Mewujudkan ASN yang Kompeten, Profesional, dan Berintegritas',
  address: 'Jl. R. Syamsudin, S.H. No. 15, Kota Sukabumi, Jawa Barat 43113',
  phone: '(0266) 123456',
  email: 'bkpsdm@sukabumikota.go.id',
  website: 'https://bkpsdm.sukabumikota.go.id',
  hours: 'Senin – Jumat, 08.00 – 16.00 WIB',
  description:
    'BKPSDM Kota Sukabumi merupakan perangkat daerah yang bertugas membantu Wali Kota dalam melaksanakan fungsi penunjang urusan pemerintahan di bidang kepegawaian serta pengembangan sumber daya manusia aparatur.',
  vision:
    'Terwujudnya Aparatur Sipil Negara yang profesional, berintegritas, dan berdaya saing untuk mendukung terwujudnya Kota Sukabumi yang maju dan sejahtera.',
  missions: [
    'Meningkatkan kualitas manajemen kepegawaian yang transparan dan akuntabel.',
    'Mengembangkan kompetensi ASN melalui pendidikan, pelatihan, dan pengembangan karier.',
    'Mewujudkan tata kelola pemerintahan yang bersih, efektif, dan efisien.',
    'Meningkatkan pelayanan publik yang prima kepada seluruh ASN dan masyarakat.',
  ],
  structure: [
    { role: 'Kepala Badan', name: 'Drs. H. Ahmad Fauzi, M.Si.' },
    { role: 'Sekretaris', name: 'Dra. Sri Wahyuni, M.M.' },
    { role: 'Kabid Pengadaan, Pemberhentian, dan Informasi', name: 'Ir. Budi Santoso, M.T.' },
    { role: 'Kabid Mutasi dan Promosi', name: 'Hj. Rina Marlina, S.Sos., M.Si.' },
    { role: 'Kabid Pengembangan Kompetensi Aparatur', name: 'Dedi Kurniawan, S.Kom., M.M.' },
    { role: 'Kabid Penilaian Kinerja Aparatur dan Penghargaan', name: 'Dewi Lestari, S.E., M.Ak.' },
  ],
} as const;

export type Profile = typeof profile;