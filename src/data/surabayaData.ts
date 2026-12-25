import type {
  AppState,
  BudgetTransaction,
  Destination,
  ExpenseCategory,
  InterestCategory,
  ItineraryDay,
  LocalEvent,
  LocalPartner,
  OutfitItem,
  PartnerCategory,
  SavedItinerary,
  TripHistoryEntry,
  WeatherCondition,
} from '../types';
import { addDaysLabel, getTodayISO } from '../utils/format';

export const IMAGES = {
  tuguPahlawan: '/src/assets/images/surabaya_tugu_pahlawan_1797822930970.jpg',
  kotaLama: '/src/assets/images/surabaya_kota_lama_1797822930786.jpg',
  suramadu: '/src/assets/images/surabaya_suramadu_1797822930815.jpg',
  houseSampoerna: '/src/assets/images/surabaya_house_sampoerna_1797822933382.jpg',
  rawon: '/src/assets/images/surabaya_kuliner_rawon_1797822932784.jpg',
  kenjeran: '/src/assets/images/surabaya_kenjeran_1797822934955.jpg',
} as const;

export const SURABAYA_WEATHER = {
  tempC: 31,
  conditionLabel: 'Cerah Berawan',
  feelsLikeC: 34,
  humidity: 68,
  windKmh: 14,
  uvLabel: 'Tinggi',
  advice: 'Gunakan baju katun menyerap keringat, kacamata hitam, dan tabir surya.',
  forecast: [
    { hour: '09:00', temp: 29, label: 'Cerah' },
    { hour: '12:00', temp: 33, label: 'Terik' },
    { hour: '15:00', temp: 31, label: 'Berawan' },
    { hour: '18:00', temp: 28, label: 'Angin sepoi' },
    { hour: '21:00', temp: 26, label: 'Nyaman' },
  ],
};

export const INTEREST_OPTIONS: {
  id: InterestCategory;
  label: string;
  desc: string;
}[] = [
  { id: 'sejarah', label: 'Sejarah', desc: 'Monumen & bangunan kolonial' },
  { id: 'kuliner', label: 'Kuliner', desc: 'Rawon, rujak cingur, lontong balap' },
  { id: 'alam', label: 'Alam', desc: 'Pantai, taman kota & hutan bambu' },
  { id: 'belanja', label: 'Belanja', desc: 'Tunjungan, thrifting & oleh-oleh' },
  { id: 'budaya', label: 'Budaya', desc: 'Kampung heritage & galeri lokal' },
];

export const WEATHER_OPTIONS: { id: WeatherCondition; label: string; temp: string }[] = [
  { id: 'cerah', label: 'Panas Terik', temp: '32°C' },
  { id: 'sore', label: 'Sore Hangat', temp: '29°C' },
  { id: 'berangin', label: 'Pesisir Berangin', temp: '28°C' },
  { id: 'malam', label: 'Malam Santai', temp: '26°C' },
];

export const EXPENSE_CATEGORIES: {
  id: ExpenseCategory;
  label: string;
  color: string;
}[] = [
  { id: 'transportasi', label: 'Transportasi', color: '#0F4C5C' },
  { id: 'makan', label: 'Makan', color: '#E07A3D' },
  { id: 'tiket', label: 'Tiket', color: '#1D8A8A' },
  { id: 'belanja', label: 'Belanja', color: '#3B6E8C' },
  { id: 'penginapan', label: 'Penginapan', color: '#647D87' },
];

export const PARTNER_CATEGORIES: { id: PartnerCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'kuliner', label: 'Kuliner' },
  { id: 'oleh-oleh', label: 'Oleh-oleh' },
  { id: 'transportasi', label: 'Transportasi' },
  { id: 'penginapan', label: 'Penginapan' },
];

export const DESTINATIONS: Destination[] = [
  {
    id: 'tugu-pahlawan',
    name: 'Tugu Pahlawan & Museum 10 November',
    shortName: 'Tugu Pahlawan',
    category: 'sejarah',
    categoryLabel: 'Sejarah',
    district: 'Bubutan',
    address: 'Jl. Pahlawan, Alun-alun Contong, Surabaya Pusat',
    description:
      'Ikon kebanggaan Kota Surabaya setinggi 41,15 meter yang mengenang perjuangan Arek-arek Suroboyo. Area bawah tanahnya menyimpan museum interaktif, diorama 10 November, serta ruang hijau yang cocok dikunjungi pagi hari.',
    openHours: '08.00 – 15.00 WIB (Selasa–Minggu)',
    ticketPrice: 5000,
    ticketLabel: 'Rp 5.000 (pelajar gratis)',
    rating: 4.8,
    reviewCount: 2840,
    distanceKm: 2.1,
    travelTimeMin: 10,
    weatherFit: 'cerah',
    recommendedOutfitId: 'outfit-heritage-breeze',
    imageUrl: IMAGES.tuguPahlawan,
    palette: ['#0F4C5C', '#1D8A8A'],
    mapPos: { x: 46, y: 36 },
    highlights: [
      'Spot foto ikonik pagi hari sebelum panas terik',
      'Diskon/gratis tiket untuk mahasiswa ber-KTM',
      'Dekat halte Suroboyo Bus koridor pusat',
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Nadia Pramesti',
        role: 'Mahasiswa UNAIR',
        rating: 5,
        date: '12 Des 2026',
        comment:
          'Museum bawah tanahnya sejuk dan rapi. Cocok banget buat trip hemat bareng teman.',
      },
      {
        id: 'rev-2',
        author: 'Raka Pratama',
        role: 'Wisatawan Bandung',
        rating: 4.5,
        date: '4 Des 2026',
        comment:
          'Datang jam 8 pagi biar dapet pencahayaan bagus dan belum terlalu ramai.',
      },
    ],
  },
  {
    id: 'kota-lama',
    name: 'Kota Lama Surabaya (Zona Eropa)',
    shortName: 'Kota Lama',
    category: 'budaya',
    categoryLabel: 'Budaya',
    district: 'Pabean Cantian',
    address: 'Jl. Rajawali & Jl. Kembang Jepun, Surabaya Utara',
    description:
      'Kawasan heritage bergaya arsitektur kolonial yang telah direvitalisasi lengkap dengan jalur pejalan kaki rapi, kedai kopi retro, sepeda antik, serta sudut foto bernuansa Eropa klasik yang hits di kalangan anak muda.',
    openHours: '24 Jam (kedai buka 10.00 – 22.00 WIB)',
    ticketPrice: 0,
    ticketLabel: 'Gratis (sewa sepeda Rp 25.000)',
    rating: 4.9,
    reviewCount: 3420,
    distanceKm: 3.4,
    travelTimeMin: 14,
    weatherFit: 'sore',
    recommendedOutfitId: 'outfit-vintage-walk',
    imageUrl: IMAGES.kotaLama,
    palette: ['#E07A3D', '#9C5230'],
    mapPos: { x: 58, y: 24 },
    highlights: [
      'Waktu terbaik mulai pukul 16.00 WIB (golden hour)',
      'Banyak coffee shop lokal ramah kantong mahasiswa',
      'Jalur ramah jalan kaki dan terhubung ke Jembatan Merah',
    ],
    reviews: [
      {
        id: 'rev-3',
        author: 'Dinda Ayu',
        role: 'Perantau Malang',
        rating: 5,
        date: '15 Des 2026',
        comment:
          'Serasa jalan-jalan sore di luar negeri! Enak banget buat hunting foto dan ngopi santai.',
      },
      {
        id: 'rev-4',
        author: 'Bagas Saputra',
        role: 'Mahasiswa ITS',
        rating: 4.8,
        date: '7 Des 2026',
        comment:
          'Akses parkir rapi dan banyak jajanan lokal di sekitar Jl. Gula.',
      },
    ],
  },
  {
    id: 'house-of-sampoerna',
    name: 'House of Sampoerna',
    shortName: 'House of Sampoerna',
    category: 'sejarah',
    categoryLabel: 'Sejarah',
    district: 'Krembangan',
    address: 'Taman Sampoerna No. 6, Surabaya Utara',
    description:
      'Kompleks bangunan bersejarah bergaya kolonial Belanda dari tahun 1862 yang menampilkan arsitektur simetris megah, galeri seni temporer, serta kafe bernuansa klasik di halaman dalam.',
    openHours: '09.00 – 18.00 WIB (Setiap Hari)',
    ticketPrice: 0,
    ticketLabel: 'Gratis masuk',
    rating: 4.7,
    reviewCount: 1960,
    distanceKm: 4.2,
    travelTimeMin: 16,
    weatherFit: 'cerah',
    recommendedOutfitId: 'outfit-heritage-breeze',
    imageUrl: IMAGES.houseSampoerna,
    palette: ['#8B4A35', '#0F4C5C'],
    mapPos: { x: 40, y: 20 },
    highlights: [
      'Area indoor ber-AC, ideal untuk berteduh saat siang terik',
      'Taman depan sangat rapi dan fotogenik',
      'Dekat dengan rute wisata Surabaya Utara',
    ],
    reviews: [
      {
        id: 'rev-5',
        author: 'Citra Maharani',
        role: 'Wisatawan Yogyakarta',
        rating: 4.8,
        date: '10 Des 2026',
        comment:
          'Gratis dan informatif banget, cocok buat istirahat sejenak pas cuaca Surabaya lagi panas.',
      },
    ],
  },
  {
    id: 'kenjeran',
    name: 'Taman Hiburan Pantai Kenjeran',
    shortName: 'Pantai Kenjeran',
    category: 'alam',
    categoryLabel: 'Alam',
    district: 'Bulak',
    address: 'Jl. Pantai Lama Kenjeran No. 1, Surabaya Timur',
    description:
      'Destinasi pesisir favorit untuk menikmati angin laut, panorama perahu nelayan, jajanan lontong kupang, hingga jembatan tepi air yang langsung menghadap Selat Madura.',
    openHours: '07.00 – 17.00 WIB (Setiap Hari)',
    ticketPrice: 15000,
    ticketLabel: 'Rp 15.000 / orang',
    rating: 4.5,
    reviewCount: 1640,
    distanceKm: 8.6,
    travelTimeMin: 26,
    weatherFit: 'berangin',
    recommendedOutfitId: 'outfit-coastal-light',
    imageUrl: IMAGES.kenjeran,
    palette: ['#1D8A8A', '#0F4C5C'],
    mapPos: { x: 80, y: 32 },
    highlights: [
      'Spot angin laut sejuk dan jajanan lontong kupang khas',
      'Pemandangan langsung ke arah Jembatan Suramadu',
      'Cocok untuk jalan santai sore bersama teman',
    ],
    reviews: [
      {
        id: 'rev-6',
        author: 'Fajar Nugroho',
        role: 'Mahasiswa UPN',
        rating: 4.5,
        date: '3 Des 2026',
        comment:
          'Anginnya kencang tapi segar banget pas sore. Jangan lupa coba es degan di pinggir pantai.',
      },
    ],
  },
  {
    id: 'suramadu',
    name: 'Anjungan Jembatan Suramadu',
    shortName: 'Suramadu',
    category: 'alam',
    categoryLabel: 'Alam',
    district: 'Tambaksari',
    address: 'Jl. Tambak Wedi, Surabaya Utara',
    description:
      'Titik pandang terbaik untuk melihat kemegahan Jembatan Suramadu sepanjang 5,4 km yang membentang di atas Selat Madura. Paling menawan saat matahari terbenam dan lampu jembatan mulai menyala.',
    openHours: '24 Jam',
    ticketPrice: 0,
    ticketLabel: 'Gratis (area publik)',
    rating: 4.8,
    reviewCount: 2210,
    distanceKm: 9.8,
    travelTimeMin: 28,
    weatherFit: 'malam',
    recommendedOutfitId: 'outfit-night-city',
    imageUrl: IMAGES.suramadu,
    palette: ['#193B4D', '#E07A3D'],
    mapPos: { x: 74, y: 14 },
    highlights: [
      'Panorama golden hour & lampu malam terbaik di Surabaya',
      'Banyak penjual jagung bakar & wedang hangat',
      'Gunakan jaket tipis karena angin selat cukup kencang',
    ],
    reviews: [
      {
        id: 'rev-7',
        author: 'Gilang Mahendra',
        role: 'Wisatawan Jakarta',
        rating: 4.9,
        date: '14 Des 2026',
        comment:
          'Sunset di sini juara! Ambil foto sekitar jam 17.15 biar warna langitnya dapet banget.',
      },
    ],
  },
  {
    id: 'rawon-setan',
    name: 'Kuliner Rawon Legendaris Embong Malang',
    shortName: 'Rawon Embong Malang',
    category: 'kuliner',
    categoryLabel: 'Kuliner',
    district: 'Genteng',
    address: 'Jl. Embong Malang No. 78, Surabaya Pusat',
    description:
      'Pengalaman kuliner khas Surabaya dengan kuah kluwek hitam pekat, potongan daging sapi empuk, kecambah segar, telur asin, dan sambal terasi pedas yang paling nikmat disantap hangat.',
    openHours: '08.00 – 03.00 WIB',
    ticketPrice: 38000,
    ticketLabel: 'Mulai Rp 38.000 / porsi',
    rating: 4.8,
    reviewCount: 4120,
    distanceKm: 1.5,
    travelTimeMin: 8,
    weatherFit: 'malam',
    recommendedOutfitId: 'outfit-night-city',
    imageUrl: IMAGES.rawon,
    palette: ['#4D3125', '#C26A36'],
    mapPos: { x: 50, y: 52 },
    highlights: [
      'Ikon kuliner malam Surabaya di pusat kota',
      'Porsi melimpah dengan daging tebal empuk',
      'Dekat pusat perbelanjaan Tunjungan Plaza',
    ],
    reviews: [
      {
        id: 'rev-8',
        author: 'Salsa Bila',
        role: 'Perantau Semarang',
        rating: 5,
        date: '16 Des 2026',
        comment:
          'Wajib banget dicoba minimal sekali selama di Surabaya. Kuahnya gurih nendang!',
      },
    ],
  },
  {
    id: 'kbs',
    name: 'Kebun Binatang Surabaya (KBS)',
    shortName: 'Kebun Binatang',
    category: 'alam',
    categoryLabel: 'Alam',
    district: 'Wonokromo',
    address: 'Jl. Setail No. 1, Darmo, Surabaya Selatan',
    description:
      'Salah satu kebun binatang tertua di Asia Tenggara dengan ratusan koleksi satwa dan pepohonan rindang di pusat kota. Cocok untuk jalan santai pagi bersama rombongan teman.',
    openHours: '08.00 – 16.00 WIB',
    ticketPrice: 15000,
    ticketLabel: 'Rp 15.000 / orang',
    rating: 4.4,
    reviewCount: 5120,
    distanceKm: 4.9,
    travelTimeMin: 18,
    weatherFit: 'cerah',
    recommendedOutfitId: 'outfit-coastal-light',
    palette: ['#1D6B53', '#398A6B'],
    mapPos: { x: 44, y: 74 },
    highlights: [
      'Harga tiket sangat ramah kantong pelajar',
      'Terhubung langsung ke Terminal Intermoda Joyoboyo',
      'Banyak jalur teduh di bawah pohon besar',
    ],
    reviews: [
      {
        id: 'rev-9',
        author: 'Aldi Wijaya',
        role: 'Mahasiswa UNESA',
        rating: 4.5,
        date: '2 Des 2026',
        comment:
          'Sekarang makin bersih dan tertata. Pakai sepatu nyaman karena areanya luas.',
      },
    ],
  },
  {
    id: 'tunjungan',
    name: 'Jalan Tunjungan & Pasar Malam Heritage',
    shortName: 'Jalan Tunjungan',
    category: 'belanja',
    categoryLabel: 'Belanja',
    district: 'Genteng',
    address: 'Jl. Tunjungan, Surabaya Pusat',
    description:
      'Koridor ikonik tempat bertemunya bangunan tempo dulu, butik lokal, thrift shop, street food kekinian, dan pertunjukan musik akustik saat akhir pekan.',
    openHours: '16.00 – 23.00 WIB (Paling ramai)',
    ticketPrice: 0,
    ticketLabel: 'Gratis masuk kawasan',
    rating: 4.9,
    reviewCount: 3890,
    distanceKm: 1.2,
    travelTimeMin: 6,
    weatherFit: 'malam',
    recommendedOutfitId: 'outfit-vintage-walk',
    palette: ['#243B53', '#E07A3D'],
    mapPos: { x: 56, y: 58 },
    highlights: [
      'Pusat nongkrong malam anak muda Surabaya',
      'Ragam tenant UMKM fashion & kopi lokal',
      'Akses jalan kaki ke Alun-alun Surabaya',
    ],
    reviews: [
      {
        id: 'rev-10',
        author: 'Tiara Kusuma',
        role: 'Mahasiswa Petra',
        rating: 5,
        date: '18 Des 2026',
        comment:
          'Vibe malam minggunya selalu seru. Banyak pilihan es krim, dimsum, dan kopi enak.',
      },
    ],
  },
];

export const LOCAL_EVENTS: LocalEvent[] = [
  {
    id: 'evt-1',
    title: 'Heritage Walk & Sketsa Kota Lama',
    dateLabel: 'Sabtu, 26 Des',
    timeLabel: '15.30 WIB',
    location: 'Zona Eropa Kota Lama',
    category: 'Budaya',
    priceLabel: 'Gratis (Kuota 40)',
    destinationId: 'kota-lama',
  },
  {
    id: 'evt-2',
    title: 'Pasar Kreatif & Musik Jalan Tunjungan',
    dateLabel: 'Minggu, 27 Des',
    timeLabel: '18.00 WIB',
    location: 'Koridor Tunjungan',
    category: 'Belanja & Musik',
    priceLabel: 'Gratis',
    destinationId: 'tunjungan',
  },
  {
    id: 'evt-3',
    title: 'Tur Malam Kuliner Rawon & Lontong Balap',
    dateLabel: 'Jumat, 1 Jan',
    timeLabel: '19.00 WIB',
    location: 'Genteng & Embong Malang',
    category: 'Kuliner',
    priceLabel: 'Mulai Rp 35.000',
    destinationId: 'rawon-setan',
  },
];

export const OUTFIT_ITEMS: OutfitItem[] = [
  {
    id: 'outfit-heritage-breeze',
    name: 'Linen Cerah & Sneakers Putih',
    styleTag: 'Heritage Santai',
    weatherFit: 'cerah',
    destinationFit: 'Tugu Pahlawan & House of Sampoerna',
    summary:
      'Setelan ringan bernapas agar tetap adem saat menjelajahi bangunan bersejarah di bawah sinar matahari Surabaya.',
    pieces: [
      'Kemeja linen lengan pendek warna krem/putih',
      'Celana chino longgar warna zaitun/abu',
      'Sneakers kanvas putih nyaman jalan jauh',
      'Totebag kanvas & kacamata UV400',
    ],
    tip: 'Pilih warna terang supaya tidak cepat menyerap panas dan kontras bagus di depan gedung kolonial.',
    primaryColor: '#F3EDE2',
    secondaryColor: '#5B6B5C',
    accentColor: '#E07A3D',
    silhouette: 'heritage',
  },
  {
    id: 'outfit-vintage-walk',
    name: 'Earth Tone Retro Walk',
    styleTag: 'Kota Lama Chic',
    weatherFit: 'sore',
    destinationFit: 'Kota Lama & Jalan Tunjungan',
    summary:
      'Perpaduan klasik minimalis yang serasi dengan fasad kolonial pastel dan pencahayaan golden hour sore.',
    pieces: [
      'Atasan knit tipis / polo sage atau terakota',
      'Celana wide-leg denim atau cokelat tua',
      'Loafers atau sepatu kasual cokelat',
      'Crossbody bag kecil untuk HP & dompet',
    ],
    tip: 'Tambahkan scarf tipis atau jam tangan kulit agar foto di sudut Kota Lama makin estetik.',
    primaryColor: '#C96F46',
    secondaryColor: '#3B4856',
    accentColor: '#E9C46A',
    silhouette: 'casual',
  },
  {
    id: 'outfit-coastal-light',
    name: 'Coastal Tee & Topi Rimba',
    styleTag: 'Santai Pesisir',
    weatherFit: 'berangin',
    destinationFit: 'Pantai Kenjeran & Kebun Binatang',
    summary:
      'Kombinasi aktif untuk area terbuka berangin yang mudah digerakkan dan tetap rapi saat terkena percikan angin laut.',
    pieces: [
      'Kaus katun combed biru laut / putih',
      'Celana cargo pendek atau kulot cepat kering',
      'Sandal gunung atau running shoes ringan',
      'Bucket hat bertali agar tidak terbang',
    ],
    tip: 'Gunakan jaket windbreaker tipis di dalam tas jika berencana lanjut hingga sore menjelang malam.',
    primaryColor: '#1D8A8A',
    secondaryColor: '#E7EDF0',
    accentColor: '#F4A261',
    silhouette: 'breezy',
  },
  {
    id: 'outfit-night-city',
    name: 'Overshirt & Street Night',
    styleTag: 'Urban Malam',
    weatherFit: 'malam',
    destinationFit: 'Suramadu & Kuliner Malam',
    summary:
      'Tampilan berlapis ringan yang menahan angin Selat Madura dan tetap stylish untuk kulineran malam di pusat kota.',
    pieces: [
      'Kaus dalam putih polos breathable',
      'Overshirt / jaket denim navy tipis',
      'Celana jeans lurus gelap',
      'Sneakers gelap tahan noda kuliner',
    ],
    tip: 'Outerwear tipis bisa mudah dilepas saat duduk di warung rawon yang hangat.',
    primaryColor: '#193B4D',
    secondaryColor: '#F4F7F8',
    accentColor: '#E07A3D',
    silhouette: 'streetwear',
  },
];

export const LOCAL_PARTNERS: LocalPartner[] = [
  {
    id: 'umkm-rawon',
    name: 'Warung Rawon Bu Dar',
    category: 'kuliner',
    categoryLabel: 'Kuliner',
    area: 'Genteng',
    address: 'Jl. Embong Malang No. 82, Surabaya',
    openHours: '09.00 – 23.00 WIB',
    rating: 4.9,
    reviewCount: 642,
    priceRange: 'Rp 25.000 – Rp 45.000',
    description:
      'Rawon rumahan generasi kedua dengan bumbu kluwek sangrai asli dan tambahan empal suwir favorit mahasiswa Surabaya.',
    featuredItems: [
      'Rawon Daging Spesial + Telur Asin',
      'Rawon Empal Suwir Hemat Mahasiswa',
      'Es Sinom Segar Botolan',
    ],
    imageUrl: IMAGES.rawon,
    palette: ['#5D3A29', '#C86D3A'],
    vouchers: [
      {
        id: 'v-rawon-1',
        title: 'Potongan Rp 10.000 Paket Rawon',
        discountLabel: 'Hemat Rp 10 rb',
        code: 'SURO-RAWON10',
        minSpend: 'Min. belanja Rp 40.000',
        validUntil: '31 Jan 2027',
        terms: 'Berlaku makan di tempat & bawa pulang. Tunjukkan kode saat bayar.',
      },
      {
        id: 'v-rawon-2',
        title: 'Gratis Es Sinom Tradisional',
        discountLabel: 'Gratis Minum',
        code: 'SINOM-GRATIS',
        minSpend: 'Pembelian 2 porsi rawon',
        validUntil: '15 Feb 2027',
        terms: 'Tidak dapat digabung dengan promo paket lainnya.',
      },
    ],
  },
  {
    id: 'umkm-lontong-balap',
    name: 'Lontong Balap & Rujak Cingur Pak Gendut',
    category: 'kuliner',
    categoryLabel: 'Kuliner',
    area: 'Tegalsari',
    address: 'Jl. Kranggan No. 60, Surabaya',
    openHours: '07.30 – 20.00 WIB',
    rating: 4.8,
    reviewCount: 518,
    priceRange: 'Rp 18.000 – Rp 35.000',
    description:
      'Sajian otentik lontong balap lentho renyah, sate kerang gurih, dan rujak cingur petis Madura dengan tingkat pedas sesuai selera.',
    featuredItems: [
      'Lontong Balap Komplit + Sate Kerang',
      'Rujak Cingur Petis Spesial',
      'Es Degan Jeruk Nipis',
    ],
    palette: ['#1D8A8A', '#0F4C5C'],
    vouchers: [
      {
        id: 'v-lontong-1',
        title: 'Diskon 15% Rujak & Lontong Balap',
        discountLabel: 'Diskon 15%',
        code: 'BALAP-SURO15',
        minSpend: 'Min. belanja Rp 30.000',
        validUntil: '28 Feb 2027',
        terms: 'Berlaku khusus pengguna SuroGuide setiap Senin–Jumat.',
      },
    ],
  },
  {
    id: 'umkm-oleholeh',
    name: 'Dapur Lapis & Kue Spikoe Arek',
    category: 'oleh-oleh',
    categoryLabel: 'Oleh-oleh',
    area: 'Gubeng',
    address: 'Jl. Dharmawangsa No. 41, Surabaya',
    openHours: '08.00 – 21.00 WIB',
    rating: 4.8,
    reviewCount: 403,
    priceRange: 'Rp 35.000 – Rp 95.000',
    description:
      'UMKM oleh-oleh kekinian menghadirkan spikoe kuno kemasan travel-friendly, kerupuk ikan kenjeran, dan sambal bu rudy pack hemat.',
    featuredItems: [
      'Spikoe Klasik Mini Box (isi 6)',
      'Sambal Bawang & Udang Kenjeran',
      'Almond Crispy Keju Surabaya',
    ],
    palette: ['#E07A3D', '#B85A26'],
    vouchers: [
      {
        id: 'v-spikoe-1',
        title: 'Cashback Rp 15.000 Oleh-oleh',
        discountLabel: 'Hemat Rp 15 rb',
        code: 'OLEH-SURO15',
        minSpend: 'Min. belanja Rp 100.000',
        validUntil: '31 Jan 2027',
        terms: 'Berlaku untuk semua paket oleh-oleh travel box.',
      },
    ],
  },
  {
    id: 'umkm-transport',
    name: 'SuroRide Rental Motor & Sepeda Listrik',
    category: 'transportasi',
    categoryLabel: 'Transportasi',
    area: 'Stasiun Gubeng',
    address: 'Jl. Stasiun Gubeng No. 14, Surabaya',
    openHours: '06.00 – 22.00 WIB',
    rating: 4.7,
    reviewCount: 289,
    priceRange: 'Rp 65.000 – Rp 120.000 / hari',
    description:
      'Layanan antar-jemput unit motor matic & sepeda listrik di sekitar Stasiun Gubeng dan Pasar Turi, sudah termasuk 2 helm SNI dan jas hujan.',
    featuredItems: [
      'Scoopy / Beat Harian (Full BBM awal)',
      'Sepeda Listrik Kota Lama (3 jam)',
      'Antar Unit Gratis Area Stasiun',
    ],
    palette: ['#0F4C5C', '#2E6F7E'],
    vouchers: [
      {
        id: 'v-ride-1',
        title: 'Potongan Sewa Motor Rp 20.000',
        discountLabel: 'Hemat Rp 20 rb',
        code: 'SURORIDE-20',
        minSpend: 'Sewa minimal 2 hari',
        validUntil: '20 Feb 2027',
        terms: 'Wajib membawa e-KTP atau KTM aktif dan SIM C.',
      },
    ],
  },
  {
    id: 'umkm-stay',
    name: 'Kost & Pod Stay Tunjungan Kita',
    category: 'penginapan',
    categoryLabel: 'Penginapan',
    area: 'Genteng',
    address: 'Jl. Ketabang Kali No. 22, Surabaya Pusat',
    openHours: 'Check-in 24 Jam',
    rating: 4.8,
    reviewCount: 311,
    priceRange: 'Rp 145.000 – Rp 260.000 / malam',
    description:
      'Penginapan kapsul & kamar minimalis modern dekat Jalan Tunjungan dan Sungai Kalimas. Fasilitas Wi-Fi kencang, loker pribadi, dan kopi pagi gratis.',
    featuredItems: [
      'Smart Capsule Single + Sarapan Roti',
      'Kamar Twin Budget Mahasiswa',
      'Area Coworking & Rooftop Santai',
    ],
    palette: ['#324B58', '#152A34'],
    vouchers: [
      {
        id: 'v-stay-1',
        title: 'Diskon Rp 35.000 Menginap Pertama',
        discountLabel: 'Hemat Rp 35 rb',
        code: 'STAYSURO-35',
        minSpend: 'Pemesanan min. 1 malam',
        validUntil: '31 Mar 2027',
        terms: 'Berlaku pemesanan langsung melalui kode voucher SuroGuide.',
      },
    ],
  },
];

export const DEFAULT_TRANSACTIONS: BudgetTransaction[] = [
  {
    id: 'tx-1',
    title: 'Suroboyo Bus & Ojol Pagi',
    category: 'transportasi',
    amount: 32000,
    date: getTodayISO(),
    notes: 'Rute Gubeng – Tugu Pahlawan',
  },
  {
    id: 'tx-2',
    title: 'Rawon Embong Malang + Es Sinom',
    category: 'makan',
    amount: 46000,
    date: getTodayISO(),
    notes: 'Makan siang berdua hemat',
  },
  {
    id: 'tx-3',
    title: 'Tiket Pantai Kenjeran',
    category: 'tiket',
    amount: 15000,
    date: getTodayISO(),
    notes: 'Tiket masuk reguler',
  },
  {
    id: 'tx-4',
    title: 'Oleh-oleh Spikoe Mini Box',
    category: 'belanja',
    amount: 65000,
    date: getTodayISO(),
    notes: 'Buat teman kos',
  },
  {
    id: 'tx-5',
    title: 'Pod Stay Tunjungan (1 malam)',
    category: 'penginapan',
    amount: 155000,
    date: getTodayISO(),
    notes: 'Check-in awal',
  },
];

export const DEFAULT_TRIP_HISTORY: TripHistoryEntry[] = [
  {
    id: 'hist-1',
    title: 'Eksplor Heritage Surabaya Pusat',
    dateRange: '14–15 Nov 2026',
    spotsCount: 5,
    totalSpent: 285000,
    highlight: 'Tugu Pahlawan · Kota Lama · Tunjungan',
  },
  {
    id: 'hist-2',
    title: 'Weekend Kuliner Malam & Pesisir',
    dateRange: '24–25 Okt 2026',
    spotsCount: 4,
    totalSpent: 340000,
    highlight: 'Rawon · Pantai Kenjeran · Suramadu',
  },
];

export function generateAIItinerary(params: {
  startDate: string;
  durationDays: number;
  targetBudget: number;
  interests: InterestCategory[];
  transportMode: string;
}): SavedItinerary {
  const daysCount = Math.max(1, Math.min(4, params.durationDays || 2));
  const preferredPool = DESTINATIONS.filter((d) =>
    params.interests.length > 0 ? params.interests.includes(d.category) : true
  );
  const backupPool = DESTINATIONS.filter((d) => !preferredPool.includes(d));
  const orderedPool = [...preferredPool, ...backupPool];

  const templates = [
    {
      time: '08:30',
      themeSlot: 'Pagi Segar',
      defaultCost: 12000,
      notePrefix: 'Mulai lebih pagi biar cuaca belum terik.',
    },
    {
      time: '11:30',
      themeSlot: 'Kuliner Siang',
      defaultCost: 35000,
      notePrefix: 'Istirahat makan siang dan isi ulang air minum.',
    },
    {
      time: '15:30',
      themeSlot: 'Sore Estetik',
      defaultCost: 20000,
      notePrefix: 'Waktu pas untuk jalan kaki santai dan berfoto.',
    },
    {
      time: '19:00',
      themeSlot: 'Malam Surabaya',
      defaultCost: 42000,
      notePrefix: 'Nikmati suasana malam dan kuliner khas lokal.',
    },
  ];

  const dayThemes = [
    'Jejak Sejarah & Kota Lama',
    'Angin Pesisir & Kuliner Khas',
    'Heritage Santai & Belanja Lokal',
    'Spot Favorit Mahasiswa Suroboyo',
  ];

  const perDayBudget = Math.max(100000, Math.round(params.targetBudget / daysCount));
  const days: ItineraryDay[] = [];

  for (let d = 0; d < daysCount; d += 1) {
    const dayItems = templates.map((slot, idx) => {
      const dest = orderedPool[(d * 4 + idx) % orderedPool.length];
      const costFromDest = dest.ticketPrice > 0 ? dest.ticketPrice : slot.defaultCost;
      const transportAdder =
        params.transportMode === 'Suroboyo Bus'
          ? 5000
          : params.transportMode === 'Motor Sewa'
          ? 10000
          : 18000;
      const adjustedCost = Math.min(
        Math.round(perDayBudget * 0.35),
        costFromDest + transportAdder
      );

      return {
        id: `it-${Date.now()}-${d}-${idx}`,
        time: slot.time,
        destinationId: dest.id,
        title: dest.shortName,
        area: dest.district,
        category: dest.category,
        estimatedCost: adjustedCost,
        distanceKm: Number((1.4 + ((idx * 1.9 + d) % 6)).toFixed(1)),
        notes: `${slot.notePrefix} Estimasi naik ${params.transportMode}.`,
      };
    });

    days.push({
      dayNumber: d + 1,
      dateLabel: addDaysLabel(params.startDate, d),
      theme: dayThemes[d % dayThemes.length],
      items: dayItems,
    });
  }

  return {
    id: `plan-${Date.now()}`,
    title:
      daysCount === 1
        ? 'One Day Trip Surabaya'
        : `Trip ${daysCount} Hari Surabaya`,
    startDate: params.startDate,
    durationDays: daysCount,
    targetBudget: params.targetBudget,
    transportMode: params.transportMode,
    interests:
      params.interests.length > 0 ? params.interests : ['sejarah', 'kuliner'],
    days,
    createdAt: new Date().toISOString(),
  };
}

export function createDefaultState(): AppState {
  const startDate = getTodayISO();
  const initialItinerary: SavedItinerary = {
    id: 'plan-default',
    title: 'Weekend Hemat Surabaya',
    startDate,
    durationDays: 2,
    targetBudget: 450000,
    transportMode: 'Suroboyo Bus',
    interests: ['sejarah', 'kuliner', 'budaya'],
    createdAt: new Date().toISOString(),
    days: [
      {
        dayNumber: 1,
        dateLabel: addDaysLabel(startDate, 0),
        theme: 'Jejak Sejarah & Kota Lama',
        items: [
          {
            id: 'item-1',
            time: '08:30',
            destinationId: 'tugu-pahlawan',
            title: 'Tugu Pahlawan',
            area: 'Bubutan',
            category: 'sejarah',
            estimatedCost: 10000,
            distanceKm: 2.1,
            notes: 'Kunjungi museum bawah tanah sebelum ramai.',
          },
          {
            id: 'item-2',
            time: '12:00',
            destinationId: 'rawon-setan',
            title: 'Rawon Embong Malang',
            area: 'Genteng',
            category: 'kuliner',
            estimatedCost: 42000,
            distanceKm: 1.8,
            notes: 'Gunakan voucher Warung Rawon Bu Dar untuk hemat Rp 10 rb.',
          },
          {
            id: 'item-3',
            time: '16:00',
            destinationId: 'kota-lama',
            title: 'Kota Lama Surabaya',
            area: 'Pabean Cantian',
            category: 'budaya',
            estimatedCost: 25000,
            distanceKm: 3.4,
            notes: 'Golden hour terbaik buat foto di Zona Eropa.',
          },
          {
            id: 'item-4',
            time: '19:30',
            destinationId: 'tunjungan',
            title: 'Jalan Tunjungan',
            area: 'Genteng',
            category: 'belanja',
            estimatedCost: 45000,
            distanceKm: 2.6,
            notes: 'Nongkrong santai sambil cari jajanan malam.',
          },
        ],
      },
      {
        dayNumber: 2,
        dateLabel: addDaysLabel(startDate, 1),
        theme: 'Angin Pesisir & Sunset',
        items: [
          {
            id: 'item-5',
            time: '09:30',
            destinationId: 'house-of-sampoerna',
            title: 'House of Sampoerna',
            area: 'Krembangan',
            category: 'sejarah',
            estimatedCost: 5000,
            distanceKm: 4.2,
            notes: 'Masuk gratis, ideal untuk wisata indoor pagi.',
          },
          {
            id: 'item-6',
            time: '15:00',
            destinationId: 'kenjeran',
            title: 'Pantai Kenjeran',
            area: 'Bulak',
            category: 'alam',
            estimatedCost: 25000,
            distanceKm: 7.4,
            notes: 'Nikmati angin laut & es degan sore hari.',
          },
          {
            id: 'item-7',
            time: '17:30',
            destinationId: 'suramadu',
            title: 'Anjungan Suramadu',
            area: 'Tambaksari',
            category: 'alam',
            estimatedCost: 20000,
            distanceKm: 4.1,
            notes: 'Bawa outer tipis untuk menahan angin selat.',
          },
        ],
      },
    ],
  };

  return {
    profile: {
      name: 'Nabila Azzahra',
      email: 'nabila.mahasiswa@email.id',
      status: 'Mahasiswa & Traveler',
      cityOrigin: 'Surabaya / Perantau',
      isLoggedIn: false,
      interests: ['sejarah', 'kuliner', 'budaya'],
      dailyBudget: 250000,
      visitDuration: 2,
      notificationsEnabled: true,
      arCameraEnabled: true,
    },
    activeItinerary: initialItinerary,
    savedItineraries: [initialItinerary],
    totalBudget: 450000,
    transactions: DEFAULT_TRANSACTIONS,
    wardrobeCollection: [
      {
        id: 'cap-initial-1',
        outfitId: 'outfit-vintage-walk',
        outfitName: 'Earth Tone Retro Walk',
        destinationName: 'Kota Lama Surabaya',
        weatherLabel: 'Sore Hangat · 29°C',
        savedAt: 'Hari ini',
        primaryColor: '#C96F46',
        secondaryColor: '#3B4856',
        accentColor: '#E9C46A',
        silhouette: 'casual',
      },
    ],
    claimedVoucherIds: [],
    favoriteDestinationIds: ['kota-lama', 'tugu-pahlawan'],
    tripHistory: DEFAULT_TRIP_HISTORY,
  };
}
