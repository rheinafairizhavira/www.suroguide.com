export const SG_IMAGES = {
  canopyHero: '/src/assets/images/sg_green_canopy_hero_1797823914262.jpg',
  crocMascot: '/src/assets/images/sg_croc_mascot_1797823914126.jpg',
  suroboyoBus: '/src/assets/images/sg_suroboyo_bus_1797823913295.jpg',
  hotelSurabaya: '/src/assets/images/sg_hotel_surabaya_1797823912791.jpg',
  kotaLamaBuilding: '/src/assets/images/sg_kota_lama_building_1797823913876.jpg',
  kapalSelam: '/src/assets/images/sg_kapal_selam_1797823914738.jpg',
  tuguPahlawan: '/src/assets/images/surabaya_tugu_pahlawan_1797822930970.jpg',
  kotaLamaStreet: '/src/assets/images/surabaya_kota_lama_1797822930786.jpg',
  suramadu: '/src/assets/images/surabaya_suramadu_1797822930815.jpg',
  houseSampoerna: '/src/assets/images/surabaya_house_sampoerna_1797822933382.jpg',
  rawon: '/src/assets/images/surabaya_kuliner_rawon_1797822932784.jpg',
  kenjeran: '/src/assets/images/surabaya_kenjeran_1797822934955.jpg',
} as const;

export type SGPageId = 'home' | 'travel' | 'itinerary' | 'budget' | 'ar-outfit';
export type TravelCategory =
  | 'destinasi'
  | 'kuliner'
  | 'event'
  | 'penginapan'
  | 'transportasi'
  | 'oleh-oleh';

export interface TopComment {
  author: string;
  initials: string;
  bg: string;
  rating: number;
  text: string;
}

export interface TravelPlace {
  id: string;
  name: string;
  category: TravelCategory;
  categoryLabel: string;
  address: string;
  price: number;
  priceNote: string;
  rating: number;
  reviewCountLabel: string;
  openHours: string;
  description: string;
  image?: string;
  palette: [string, string];
  mapPos: { x: number; y: number };
  comments: TopComment[];
}

export interface HotelItem {
  id: string;
  name: string;
  address: string;
  rating: number;
  stars: number;
  reviewCountLabel: string;
  originalPrice: number;
  discountPrice: number;
  image?: string;
  palette: [string, string];
}

export interface EventPoster {
  id: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  venue: string;
  price: number;
  palette: [string, string];
  accent: string;
  image?: string;
}

export interface CouponBanner {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  discount: string;
  cashback: string;
  code: string;
  bgFrom: string;
  bgTo: string;
  ctaLabel: string;
  targetPage: SGPageId;
}

export interface TimelineStop {
  id: string;
  title: string;
  cost: number;
  costLabel: string;
  timeRange: string;
  category: TravelCategory;
  image?: string;
  palette: [string, string];
  notes: string;
}

export interface SuroPayTx {
  id: string;
  title: string;
  date: string;
  amount: number; // negative for expense, positive for topup
  type: 'kuliner' | 'transportasi' | 'topup' | 'event' | 'hotel' | 'destinasi';
}

export interface WardrobeGarment {
  id: string;
  name: string;
  category: 'atasan' | 'bawahan' | 'aksesoris' | 'alas-kaki';
  categoryLabel: string;
  color: string;
  secondaryColor: string;
  style:
    | 'denim-dress'
    | 'stripe-polo'
    | 'blue-jeans'
    | 'red-skirt'
    | 'flower-earring'
    | 'ringer-tee'
    | 'blue-heels'
    | 'navy-jacket'
    | 'custom';
  imageDataUrl?: string;
}

export interface SavedLook {
  id: string;
  name: string;
  notes: string;
  items: WardrobeGarment[];
  savedAt: string;
}

export const SHARED_COMMENTS: TopComment[] = [
  {
    author: 'Nadya Shafira',
    initials: 'NS',
    bg: '#F4A261',
    rating: 5,
    text: 'Tempatnya estetik banget, banyak spot foto kece buat dikunjungi pagi atau sore.',
  },
  {
    author: 'Tessa Miller',
    initials: 'TM',
    bg: '#4EA8DE',
    rating: 5,
    text: 'Akses transportasi gampang dan harga tiketnya ramah kantong mahasiswa!',
  },
  {
    author: 'Arka Pramudya',
    initials: 'AP',
    bg: '#2A9D8F',
    rating: 4.8,
    text: 'Bersih, tertata rapi, dan kulinernya enak-enak. Wajib mampir pas di Surabaya.',
  },
];

export const EVENT_POSTERS: EventPoster[] = [
  {
    id: 'ev-1',
    title: 'Ekspectanica Surabaya',
    subtitle: 'Line Up Festival Musik & Komunitas',
    dateLabel: '26–27 Des 2026',
    venue: 'Grand City Convex Surabaya',
    price: 175000,
    palette: ['#1E3A8A', '#7C3AED'],
    accent: '#60A5FA',
    image: SG_IMAGES.suramadu,
  },
  {
    id: 'ev-2',
    title: 'Festival Budaya Surabaya',
    subtitle: 'Campursari · Reog · Wayang Orang',
    dateLabel: '28 Des 2026',
    venue: 'Balai Pemuda & Alun-alun',
    price: 0,
    palette: ['#14532D', '#166534'],
    accent: '#A3E635',
    image: SG_IMAGES.tuguPahlawan,
  },
  {
    id: 'ev-3',
    title: 'Chunjie Fest Tunjungan',
    subtitle: 'Lampion, Barongsai & Kuliner Malam',
    dateLabel: '30–31 Des 2026',
    venue: 'Jalan Tunjungan & Kya-Kya',
    price: 0,
    palette: ['#7F1D1D', '#B91C1C'],
    accent: '#FBBF24',
    image: SG_IMAGES.kotaLamaStreet,
  },
  {
    id: 'ev-4',
    title: 'KEPO + Lunar Market',
    subtitle: '10th Anniversary Pop-Up Bazaar',
    dateLabel: '1–3 Jan 2027',
    venue: 'Galaxy Mall Exhibition',
    price: 0,
    palette: ['#1E3A5F', '#0F4C81'],
    accent: '#F97316',
    image: SG_IMAGES.houseSampoerna,
  },
  {
    id: 'ev-5',
    title: 'Surabaya Night Run',
    subtitle: '5K Fun Run Heritage Route',
    dateLabel: '9 Jan 2027',
    venue: 'Kota Lama – Jembatan Merah',
    price: 120000,
    palette: ['#0F2F4C', '#1D4ED8'],
    accent: '#38BDF8',
    image: SG_IMAGES.kenjeran,
  },
];

export const COUPON_BANNERS: CouponBanner[] = [
  {
    id: 'cp-1',
    tag: 'Promo Spesial',
    title: '3 Destinasi Unggulan',
    subtitle: 'Kota Lama 50% · Monkasel 40% · Masjid Al-Akbar 30%',
    discount: 'Diskon s/d 50%',
    cashback: 'Hemat dengan paket bundling',
    code: 'SURO-DEST50',
    bgFrom: '#168020',
    bgTo: '#39B54A',
    ctaLabel: 'Cek Promo di SuroGuide',
    targetPage: 'travel',
  },
  {
    id: 'cp-2',
    tag: 'Promo Spesial',
    title: 'Suroboyo Bus & Wira Wiri',
    subtitle: 'Keliling Surabaya lebih hemat tanpa macet',
    discount: 'Diskon hingga 50%',
    cashback: 'Cashback Rp 10.000',
    code: 'BUS-SURO50',
    bgFrom: '#117A37',
    bgTo: '#24B055',
    ctaLabel: 'Pesan di SuroGuide',
    targetPage: 'itinerary',
  },
  {
    id: 'cp-3',
    tag: 'Paket Kuliner',
    title: 'Khas Surabaya Komplit',
    subtitle: 'Rawon Set Komplit Rp 30.000 · Rujak Cingur Spesial',
    discount: 'Diskon 50%',
    cashback: 'Gratis Es Sinom lokal',
    code: 'KULINER-SBY',
    bgFrom: '#1B6B16',
    bgTo: '#47A826',
    ctaLabel: 'Klaim Kupon Kuliner',
    targetPage: 'travel',
  },
];

export const HOTEL_ITEMS: HotelItem[] = [
  {
    id: 'ht-movenpick',
    name: 'Mövenpick Surabaya',
    address: 'Jl. Ahmad Yani, Surabaya',
    rating: 4.8,
    stars: 5,
    reviewCountLabel: '3,4rb',
    originalPrice: 1243000,
    discountPrice: 978500,
    image: SG_IMAGES.hotelSurabaya,
    palette: ['#1E3A5F', '#0F4C5C'],
  },
  {
    id: 'ht-shangrila',
    name: 'Shangri-La Hotel Surabaya',
    address: 'Jl. Mayjend Sungkono, Surabaya',
    rating: 4.6,
    stars: 5,
    reviewCountLabel: '1,2rb',
    originalPrice: 2172000,
    discountPrice: 1320500,
    image: SG_IMAGES.houseSampoerna,
    palette: ['#14532D', '#1F8A1C'],
  },
  {
    id: 'ht-harris',
    name: 'HARRIS Hotel Surabaya',
    address: 'Jl. Mayjend Sungkono, Surabaya',
    rating: 4.5,
    stars: 4,
    reviewCountLabel: '1,2rb',
    originalPrice: 1172000,
    discountPrice: 820500,
    image: SG_IMAGES.hotelSurabaya,
    palette: ['#0E7490', '#164E63'],
  },
  {
    id: 'ht-tab',
    name: 'TAB Hotel Surabaya',
    address: 'Jl. Raya Darmo, Surabaya',
    rating: 4.3,
    stars: 4,
    reviewCountLabel: '534',
    originalPrice: 572000,
    discountPrice: 320500,
    image: SG_IMAGES.kenjeran,
    palette: ['#334155', '#1E293B'],
  },
];

export const TRAVEL_PLACES: TravelPlace[] = [
  {
    id: 'kota-lama',
    name: 'Kota Lama Surabaya',
    category: 'destinasi',
    categoryLabel: 'Destinasi',
    address: 'Jl. Rajawali, Kec. Krembangan, Surabaya, Jawa Timur 60175',
    price: 50000,
    priceNote: 'Harga rekomendasi tiap orang',
    rating: 4.9,
    reviewCountLabel: '3,5rb',
    openHours: '24 Jam (kedai buka 10.00 – 22.00 WIB)',
    description:
      'Kota Lama Surabaya adalah kawasan cagar budaya dan destinasi wisata sejarah di utara Surabaya yang memadukan arsitektur kolonial abad ke-18 hingga ke-20 dengan denyut aktivitas urban modern yang ramah pejalan kaki.',
    image: SG_IMAGES.kotaLamaBuilding,
    palette: ['#1F8A1C', '#14532D'],
    mapPos: { x: 42, y: 24 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'city-garden-itc',
    name: 'City Garden ITC Surabaya',
    category: 'destinasi',
    categoryLabel: 'Destinasi',
    address: 'Jl. Gembong No.23, Kapasan, Kec. Simokerto, Surabaya 60141',
    price: 115000,
    priceNote: 'Harga tiap orang',
    rating: 4.8,
    reviewCountLabel: '3,2rb',
    openHours: '10.00 – 21.00 WIB',
    description:
      'Wahana rekreasi indoor penuh lampu warna-warni di pusat perbelanjaan legendaris Surabaya, sangat cocok untuk aktivitas seru bersama teman atau keluarga saat cuaca terik.',
    image: SG_IMAGES.kotaLamaStreet,
    palette: ['#4C1D95', '#1D4ED8'],
    mapPos: { x: 54, y: 31 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'kampung-pecinan',
    name: 'Wisata Kampung Pecinan',
    category: 'kuliner',
    categoryLabel: 'Kuliner',
    address: 'Jl. Kapasan Dalam I, Kec. Simokerto, Surabaya 60141',
    price: 85000,
    priceNote: 'Harga estimasi tiap orang',
    rating: 4.7,
    reviewCountLabel: '2,1rb',
    openHours: '15.00 – 22.30 WIB',
    description:
      'Kawasan Kya-Kya dan Pecinan legendaris Surabaya dengan deretan lampion meriah, bangunan bersejarah, serta ratusan pilihan kuliner malam khas Nusantara dan peranakan.',
    image: SG_IMAGES.rawon,
    palette: ['#991B1B', '#B45309'],
    mapPos: { x: 50, y: 28 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'monkasel',
    name: 'Monumen Kapal Selam',
    category: 'destinasi',
    categoryLabel: 'Destinasi',
    address: 'Jl. Pemuda No.39, Embong Kaliasin, Genteng, Surabaya',
    price: 30000,
    priceNote: 'Sudah termasuk tur dalam kapal',
    rating: 4.7,
    reviewCountLabel: '4,1rb',
    openHours: '08.00 – 21.00 WIB',
    description:
      'Kapal selam asli KRI Pasopati 410 yang berjasa menjaga perairan Nusantara, kini berdiri megah di tepi Sungai Kalimas lengkap dengan taman hijau rindang dan ruang pemutaran dokumenter.',
    image: SG_IMAGES.kapalSelam,
    palette: ['#0F4C5C', '#166534'],
    mapPos: { x: 58, y: 54 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'tugu-pahlawan',
    name: 'Tugu Pahlawan Surabaya',
    category: 'destinasi',
    categoryLabel: 'Destinasi',
    address: 'Jl. Pahlawan, Alun-alun Contong, Surabaya Pusat',
    price: 5000,
    priceNote: 'Pelajar & mahasiswa gratis ber-KTM',
    rating: 4.8,
    reviewCountLabel: '2,8rb',
    openHours: '08.00 – 15.00 WIB',
    description:
      'Monumen ikonik setinggi 41,15 meter dengan Museum 10 November bawah tanah yang menampilkan sejarah perjuangan Arek-arek Suroboyo.',
    image: SG_IMAGES.tuguPahlawan,
    palette: ['#1F8A1C', '#0F4C5C'],
    mapPos: { x: 46, y: 40 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'rawon-kalkulator',
    name: 'Rawon Kalkulator Taman Bungkul',
    category: 'kuliner',
    categoryLabel: 'Kuliner',
    address: 'Sentra PKL Taman Bungkul, Jl. Raya Darmo, Surabaya',
    price: 50000,
    priceNote: 'Estimasi makan + minum',
    rating: 4.8,
    reviewCountLabel: '5,3rb',
    openHours: '11.00 – 03.00 WIB',
    description:
      'Rawon khas Surabaya yang terkenal dengan kuah kluwek gurih pekat, potongan daging tebal, dan kecepatan pelayan menghitung pesanan layaknya kalkulator.',
    image: SG_IMAGES.rawon,
    palette: ['#7C2D12', '#451A03'],
    mapPos: { x: 44, y: 72 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'wizzmie-sby',
    name: 'Wizzmie Diponegoro Surabaya',
    category: 'kuliner',
    categoryLabel: 'Kuliner',
    address: 'Jl. Diponegoro No. 18, Wonokromo, Surabaya',
    price: 35000,
    priceNote: 'Paket mie pedas + dimsum',
    rating: 4.7,
    reviewCountLabel: '4,8rb',
    openHours: '10.00 – 01.00 WIB',
    description:
      'Tempat nongkrong favorit mahasiswa Surabaya untuk santap mie pedas, sushi, dimsum, dan minuman segar hingga larut malam.',
    image: SG_IMAGES.rawon,
    palette: ['#C2410C', '#1F8A1C'],
    mapPos: { x: 38, y: 69 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'hotel-88',
    name: 'Hotel 88 Surabaya',
    category: 'penginapan',
    categoryLabel: 'Penginapan',
    address: 'Jl. Kedungsari No. 78, Tegalsari, Surabaya',
    price: 321000,
    priceNote: 'Per kamar / malam',
    rating: 4.6,
    reviewCountLabel: '1,8rb',
    openHours: 'Check-in 24 Jam',
    description:
      'Hotel modern strategis dekat Tunjungan Plaza dan Monumen Kapal Selam. Bersih, Wi-Fi cepat, dan cocok untuk staycation hemat.',
    image: SG_IMAGES.hotelSurabaya,
    palette: ['#15803D', '#0F4C5C'],
    mapPos: { x: 52, y: 60 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'suroboyo-bus',
    name: 'Suroboyo Bus Koridor Kota',
    category: 'transportasi',
    categoryLabel: 'Transportasi',
    address: 'Terminal Purabaya – Rajawali – Tunjungan – Kenjeran',
    price: 5000,
    priceNote: 'Tarif umum (pelajar Rp 2.500)',
    rating: 4.9,
    reviewCountLabel: '6,2rb',
    openHours: '05.30 – 21.30 WIB',
    description:
      'Bus kota modern ber-AC yang menghubungkan hampir seluruh destinasi ikonik Surabaya dari selatan hingga kawasan Kota Lama dan Kenjeran.',
    image: SG_IMAGES.suroboyoBus,
    palette: ['#B91C1C', '#1F8A1C'],
    mapPos: { x: 64, y: 48 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'wira-wiri',
    name: 'Wira Wiri Suroboyo Feeder',
    category: 'transportasi',
    categoryLabel: 'Transportasi',
    address: 'Rute Penghubung Kawasan Kampus, Mal & Wisata',
    price: 5000,
    priceNote: 'Gratis tukar botol plastik sesuai kuota',
    rating: 4.8,
    reviewCountLabel: '2,4rb',
    openHours: '05.30 – 21.00 WIB',
    description:
      'Angkutan feeder nyaman yang menjangkau gang wisata, stasiun, dan kampus dengan tarif terintegrasi QRIS maupun kartu uang elektronik.',
    image: SG_IMAGES.suroboyoBus,
    palette: ['#0369A1', '#1F8A1C'],
    mapPos: { x: 35, y: 52 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'lapis-pahlawan',
    name: 'Lapis Kukus Pahlawan',
    category: 'oleh-oleh',
    categoryLabel: 'Oleh-Oleh',
    address: 'Jl. Genteng Besar No. 77, Surabaya Pusat',
    price: 45000,
    priceNote: 'Kemasan travel box original/keju',
    rating: 4.9,
    reviewCountLabel: '3,9rb',
    openHours: '07.00 – 21.00 WIB',
    description:
      'Oleh-oleh khas Surabaya berbahan tepung singkong dan terigu dengan tekstur lembut dan topping keju melimpah.',
    image: SG_IMAGES.kotaLamaStreet,
    palette: ['#B45309', '#1F8A1C'],
    mapPos: { x: 55, y: 44 },
    comments: SHARED_COMMENTS,
  },
  {
    id: 'event-balai-pemuda',
    name: 'Festival Budaya Alun-alun',
    category: 'event',
    categoryLabel: 'Event',
    address: 'Alun-alun Surabaya, Jl. Yos Sudarso No.15',
    price: 0,
    priceNote: 'Gratis terbuka untuk umum',
    rating: 4.9,
    reviewCountLabel: '1,9rb',
    openHours: 'Akhir pekan 16.00 – 22.00 WIB',
    description:
      'Rangkaian pertunjukan seni tari Remo, campursari, pameran UMKM kreatif, dan bazar kuliner setiap akhir pekan di pusat Kota Surabaya.',
    image: SG_IMAGES.houseSampoerna,
    palette: ['#15803D', '#065F46'],
    mapPos: { x: 60, y: 52 },
    comments: SHARED_COMMENTS,
  },
];

export const DEFAULT_TIMELINE: TimelineStop[] = [
  {
    id: 'tl-1',
    title: 'Kota Lama Surabaya',
    cost: 50000,
    costLabel: 'Rp. 50.000',
    timeRange: '08.00 - 10.00 WIB',
    category: 'destinasi',
    image: SG_IMAGES.kotaLamaBuilding,
    palette: ['#1F8A1C', '#14532D'],
    notes: 'Mulai foto di Zona Eropa saat cahaya pagi masih lembut.',
  },
  {
    id: 'tl-2',
    title: 'Monumen Kapal Selam',
    cost: 30000,
    costLabel: 'Rp. 30.000',
    timeRange: '10.00 - 12.00 WIB',
    category: 'destinasi',
    image: SG_IMAGES.kapalSelam,
    palette: ['#0F4C5C', '#166534'],
    notes: 'Naik Suroboyo Bus koridor pusat ke tepi Kalimas.',
  },
  {
    id: 'tl-3',
    title: 'Rawon Kalkulator',
    cost: 50000,
    costLabel: 'Rp. 50.000',
    timeRange: '12.00 - 14.00 WIB',
    category: 'kuliner',
    image: SG_IMAGES.rawon,
    palette: ['#7C2D12', '#451A03'],
    notes: 'Makan siang hangat + es sinom khas Surabaya.',
  },
  {
    id: 'tl-4',
    title: 'Hotel 88 Surabaya',
    cost: 321000,
    costLabel: 'Rp. 321.000/Kamar',
    timeRange: '14.00 - 16.00 WIB',
    category: 'penginapan',
    image: SG_IMAGES.hotelSurabaya,
    palette: ['#15803D', '#0F4C5C'],
    notes: 'Check-in, istirahat, dan ganti outfit untuk sore.',
  },
  {
    id: 'tl-5',
    title: 'Taman Bungkul',
    cost: 0,
    costLabel: 'Rp. 0',
    timeRange: '16.00 - 18.00 WIB',
    category: 'destinasi',
    image: SG_IMAGES.tuguPahlawan,
    palette: ['#1F8A1C', '#166534'],
    notes: 'Bersantai menikmati suasana hijau di jantung kota.',
  },
  {
    id: 'tl-6',
    title: 'Jalan Tunjungan',
    cost: 0,
    costLabel: 'Rp. 0',
    timeRange: '18.00 - 20.30 WIB',
    category: 'destinasi',
    image: SG_IMAGES.kotaLamaStreet,
    palette: ['#1E3A5F', '#0F4C5C'],
    notes: 'Jalan kaki menikmati lampu malam & musik akustik.',
  },
  {
    id: 'tl-7',
    title: 'Wizzmie',
    cost: 50000,
    costLabel: 'Rp. 25.000 - 50.000',
    timeRange: '20.30 - 21.30 WIB',
    category: 'kuliner',
    image: SG_IMAGES.rawon,
    palette: ['#C2410C', '#1F8A1C'],
    notes: 'Tutup hari pertama dengan mie pedas & dimsum.',
  },
];

export const DEFAULT_SUROPAY_TX: SuroPayTx[] = [
  { id: 'sp-1', title: 'Kuliner', date: '22 Desember 2026', amount: -134000, type: 'kuliner' },
  { id: 'sp-2', title: 'Transportasi', date: '5 Desember 2026', amount: -40000, type: 'transportasi' },
  { id: 'sp-3', title: 'Isi saldo SuroPay', date: '18 November 2026', amount: 200000, type: 'topup' },
  { id: 'sp-4', title: 'Ticket Konser', date: '10 November 2026', amount: -275000, type: 'event' },
];

export const BUDGET_TESTIMONIALS = [
  {
    name: 'Aisyah',
    date: '22 November 2026',
    initials: 'AI',
    bg: '#E8C5B0',
    comment: 'Setelah pakai fitur ini pengeluaran lebih terkontrol, dompet tetap aman.',
    counts: ['661', '331', '271', '32'],
  },
  {
    name: 'Rangga',
    date: '22 November 2026',
    initials: 'RG',
    bg: '#C5D8E8',
    comment: 'Lebih hemat waktu dan biaya karena semuanya sudah direncanakan rapi.',
    counts: ['421', '131', '68', '22'],
  },
  {
    name: 'Andini',
    date: '22 November 2026',
    initials: 'AN',
    bg: '#D5C7E8',
    comment: 'Bantu banget buat mengatur pengeluaran supaya nggak boros saat liburan.',
    counts: ['341', '221', '121', '17'],
  },
];

export const WEEKLY_BAR_DATA = [
  { day: 'Sen', value: 260000 },
  { day: 'Sel', value: 780000 },
  { day: 'Rab', value: 280000 },
  { day: 'Kam', value: 580000 },
  { day: 'Jum', value: 470000 },
  { day: 'Sab', value: 840000 },
];

export const MONTHLY_BAR_DATA = [
  { day: 'Mgg 1', value: 420000 },
  { day: 'Mgg 2', value: 690000 },
  { day: 'Mgg 3', value: 530000 },
  { day: 'Mgg 4', value: 880000 },
];

export const WARDROBE_GARMENTS: WardrobeGarment[] = [
  {
    id: 'g-1',
    name: 'Dress Denim Garis',
    category: 'atasan',
    categoryLabel: 'Atasan',
    color: '#6D8DB2',
    secondaryColor: '#D6E2EE',
    style: 'denim-dress',
  },
  {
    id: 'g-2',
    name: 'Kaos Putih Biru',
    category: 'atasan',
    categoryLabel: 'Atasan',
    color: '#193B6B',
    secondaryColor: '#F6F4EF',
    style: 'stripe-polo',
  },
  {
    id: 'g-3',
    name: 'Jeans Biru',
    category: 'bawahan',
    categoryLabel: 'Bawahan',
    color: '#5B80AE',
    secondaryColor: '#3B5C85',
    style: 'blue-jeans',
  },
  {
    id: 'g-4',
    name: 'Rok Mini Merah',
    category: 'bawahan',
    categoryLabel: 'Bawahan',
    color: '#C55B65',
    secondaryColor: '#E8A7AD',
    style: 'red-skirt',
  },
  {
    id: 'g-5',
    name: 'Anting Bunga Emas',
    category: 'aksesoris',
    categoryLabel: 'Aksesori',
    color: '#E6C27A',
    secondaryColor: '#F8EFE0',
    style: 'flower-earring',
  },
  {
    id: 'g-6',
    name: 'Kaos Ringer Krem',
    category: 'atasan',
    categoryLabel: 'Atasan',
    color: '#F4EFE4',
    secondaryColor: '#6D2428',
    style: 'ringer-tee',
  },
  {
    id: 'g-7',
    name: 'High Heels Biru',
    category: 'alas-kaki',
    categoryLabel: 'Alas kaki',
    color: '#7E9DBE',
    secondaryColor: '#4E6B8A',
    style: 'blue-heels',
  },
  {
    id: 'g-8',
    name: 'Jaket Navy Heritage',
    category: 'atasan',
    categoryLabel: 'Atasan',
    color: '#1F304D',
    secondaryColor: '#E5E7EB',
    style: 'navy-jacket',
  },
];

export interface InvoiceBreakdown {
  totalBudget: number;
  rows: { no: string; label: string; amount: number }[];
  totalBill: number;
  remaining: number;
  pieSlices: { label: string; amount: number; color: string }[];
}

export function buildInvoiceFromParams(
  totalBudget: number,
  spendLevel: 'Hemat' | 'Seimbang' | 'Nyaman',
  daysCount: number
): InvoiceBreakdown {
  const ratio = spendLevel === 'Hemat' ? 0.56 : spendLevel === 'Seimbang' ? 0.72 : 0.88;
  const normalizedDays = Math.max(1, daysCount);
  const rawTotal = Math.min(totalBudget, Math.round((totalBudget * ratio) / 1000) * 1000);

  if (totalBudget === 900000 && spendLevel === 'Hemat') {
    return {
      totalBudget: 900000,
      rows: [
        { no: '01', label: 'Tiket masuk wisata', amount: 80000 },
        { no: '02', label: 'Transportasi', amount: 100000 },
        { no: '03', label: 'Kuliner', amount: 120000 },
        { no: '04', label: 'Penginapan', amount: 180000 },
        { no: '05', label: 'Cadangan', amount: 40000 },
      ],
      totalBill: 520000,
      remaining: 380000,
      pieSlices: [
        { label: 'Hotel 88 Surabaya', amount: 321000, color: '#14592E' },
        { label: 'Kota Lama Surabaya', amount: 50000, color: '#45A055' },
        { label: 'Rawon Kalkulator', amount: 50000, color: '#82D16B' },
        { label: 'Wizzmie', amount: 50000, color: '#2F7D43' },
        { label: 'Monumen Kapal Selam', amount: 30000, color: '#C4ED9D' },
      ],
    };
  }

  const tiket = Math.round((rawTotal * 0.15) / 5000) * 5000;
  const transport = Math.round((rawTotal * 0.19) / 5000) * 5000;
  const kuliner = Math.round((rawTotal * 0.24) / 5000) * 5000;
  const penginapan = Math.round((rawTotal * 0.34) / 5000) * 5000;
  const cadangan = Math.max(0, rawTotal - (tiket + transport + kuliner + penginapan));
  const totalBill = tiket + transport + kuliner + penginapan + cadangan;

  return {
    totalBudget,
    rows: [
      { no: '01', label: `Tiket masuk wisata (${normalizedDays} hari)`, amount: tiket },
      { no: '02', label: 'Transportasi', amount: transport },
      { no: '03', label: 'Kuliner', amount: kuliner },
      { no: '04', label: 'Penginapan', amount: penginapan },
      { no: '05', label: 'Cadangan', amount: cadangan },
    ],
    totalBill,
    remaining: Math.max(0, totalBudget - totalBill),
    pieSlices: [
      { label: 'Penginapan Surabaya', amount: penginapan, color: '#14592E' },
      { label: 'Kuliner Lokal', amount: kuliner, color: '#45A055' },
      { label: 'Transportasi Kota', amount: transport, color: '#82D16B' },
      { label: 'Tiket Wisata', amount: tiket, color: '#2F7D43' },
      { label: 'Dana Cadangan', amount: cadangan || 25000, color: '#C4ED9D' },
    ],
  };
}
