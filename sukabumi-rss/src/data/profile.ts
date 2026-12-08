export const profile = {
  name: 'BKPSDM Kota Sukabumi',
  fullName:
    'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia Kota Sukabumi',
  tagline: 'Mewujudkan ASN yang BerAKHLAK',
  address: 'Jl. R. Syamsudin, S.H. No. 15, Kota Sukabumi, Jawa Barat 43113',
  phone: '(+62) 214456',
  email: 'bkpsdmsukabumikota@gmail.com',
  website: 'https://bkpsdm.sukabumikota.go.id',
  AI: 'https://sukasai.sukabumikota.go.id',
  hours: 'Senin – Jumat, 08.00 – 16.00 WIB',
  dataset: `https://opendata.sukabumikota.go.id/organisasi/badan_kepegawaian_dan_pengembangan_sumber_daya_manusia_kota_s`,
  description:
    'BKPSDM Kota Sukabumi merupakan perangkat daerah yang bertugas membantu Wali Kota dalam melaksanakan fungsi penunjang urusan pemerintahan di bidang kepegawaian serta pengembangan sumber daya manusia aparatur.',
  vision:
    'Terwujudnya Aparatur Sipil Negara yang meiliki nilai dasar BerAKHLAK untuk mendukung terwujudnya Kota Sukabumi yang maju dan sejahtera.',
  missions: [
    'Meningkatkan kualitas manajemen kepegawaian yang transparan dan akuntabel.',
    'Mengembangkan kompetensi ASN melalui pendidikan, pelatihan, dan pengembangan karier.',
    'Mewujudkan tata kelola pemerintahan yang bersih, efektif, dan efisien.',
    'Meningkatkan pelayanan publik yang prima kepada seluruh ASN dan masyarakat.',
  ],
  structure: [
    { role: 'Kepala Badan', name: 'Taufik Hidayah, S.T., M.Tr.A.P.', nickname:"Taufik" },
    { role: 'Sekretaris', name: 'Anton Lugiawan, S.STP.', nickname:"Anton" },
  ],
} as const;

export type Profile = typeof profile;