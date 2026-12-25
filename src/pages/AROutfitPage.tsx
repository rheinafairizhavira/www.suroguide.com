import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ImagePlus,
  Lock,
  Share2,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SGGarmentArt } from '../components/sg/SGGarmentArt';
import {
  SG_IMAGES,
  type SavedLook,
  type WardrobeGarment,
} from '../data/figmaData';

interface AROutfitPageProps {
  garments: WardrobeGarment[];
  onAddGarment: (g: WardrobeGarment) => void;
  onSaveLook: (look: SavedLook) => void;
  onBackHome: () => void;
  onToast: (title: string, desc?: string) => void;
}

type FilterTab = 'semua' | 'atasan' | 'bawahan' | 'aksesoris';
const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'atasan', label: 'Atasan' },
  { id: 'bawahan', label: 'Bawahan' },
  { id: 'aksesoris', label: 'Aksesori' },
];

export const AROutfitPage: React.FC<AROutfitPageProps> = ({
  garments,
  onAddGarment,
  onSaveLook,
  onBackHome,
  onToast,
}) => {
  const [step, setStep] = useState<'wardrobe' | 'camera' | 'result'>('wardrobe');
  const [tryOnMode, setTryOnMode] = useState<'AR' | 'AI'>('AR');
  const [activeTab, setActiveTab] = useState<FilterTab>('semua');
  const [showAll, setShowAll] = useState(false);

  // Default selected outfit matches Figma right sidebar: Jeans Biru, Kaos Putih Biru, High Heels Biru
  const [selectedIds, setSelectedIds] = useState<string[]>(['g-3', 'g-2', 'g-7']);
  const [notes, setNotes] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (step !== 'camera') {
      stopCamera();
      return;
    }
    let cancelled = false;
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Kamera tidak tersedia di perangkat ini — menampilkan pratinjau Kota Lama Surabaya.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
        setCameraError(null);
      } catch {
        setCameraError(
          'Izin kamera belum aktif — menampilkan latar simulasi Kota Lama Surabaya.'
        );
      }
    };
    void startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [step]);

  const filteredGarments = garments.filter((g) => {
    if (activeTab === 'semua') return true;
    if (activeTab === 'aksesoris') {
      return g.category === 'aksesoris' || g.category === 'alas-kaki';
    }
    return g.category === activeTab;
  });

  const displayedGarments = showAll ? filteredGarments : filteredGarments.slice(0, 6);
  const selectedGarments = garments.filter((g) => selectedIds.includes(g.id));
  const usedCapacity = Math.min(50, garments.length + 4);
  const capacityPct = Math.round((usedCapacity / 50) * 100);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onToast('Format file tidak didukung', 'Gunakan gambar JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onToast('Ukuran foto terlalu besar', 'Maksimal 4 MB per foto pakaian.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 22) || 'Pakaian Baru';
      const newItem: WardrobeGarment = {
        id: `custom-${Date.now()}`,
        name: cleanName,
        category: 'atasan',
        categoryLabel: 'Atasan',
        color: '#1F8A1C',
        secondaryColor: '#DFF9DC',
        style: 'custom',
        imageDataUrl: dataUrl,
      };
      onAddGarment(newItem);
      setSelectedIds((prev) => [...prev, newItem.id]);
      onToast('Foto pakaian ditambahkan!', `${cleanName} tersimpan lokal di Lemari Digital.`);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLook = () => {
    if (selectedGarments.length === 0) {
      onToast('Pilih minimal 1 pakaian terlebih dahulu');
      return;
    }
    const look: SavedLook = {
      id: `look-${Date.now()}`,
      name: `Look Surabaya (${selectedGarments.length} item)`,
      notes: notes.trim() || 'Padu padan nyaman untuk wisata Kota Lama Surabaya.',
      items: selectedGarments,
      savedAt: new Date().toLocaleDateString('id-ID'),
    };
    onSaveLook(look);
    onToast('Hasil look tersimpan ke Lemari Digital!', look.name);
  };

  const handleShareLook = () => {
    const shareText = `Look Surabaya SuroGuide: ${selectedGarments
      .map((g) => g.name)
      .join(', ')}`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    onToast('Link look disalin!', 'Bagikan gaya Surabaya kamu ke teman.');
  };

  return (
    <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 md:px-8 pb-12 sg-fade-up">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadFile}
      />

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (step === 'result') setStep('camera');
              else if (step === 'camera') setStep('wardrobe');
              else onBackHome();
            }}
            aria-label="Kembali"
            className="w-10 h-10 rounded-xl bg-white shadow-md flex items-center justify-center text-[#1F8A1C] hover:scale-105 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2.6} />
          </button>
          <div>
            <h1 className="font-display text-[20px] md:text-[24px] font-extrabold text-white drop-shadow-sm leading-tight">
              {step === 'wardrobe'
                ? 'Lemari Digital'
                : step === 'camera'
                ? `${tryOnMode} Virtual Try-On`
                : 'Hasil Look Surabaya'}
            </h1>
            <p className="text-[12.5px] text-white/90">
              {step === 'wardrobe'
                ? 'Pilih koleksi pakaianmu lalu coba langsung dengan AR atau AI'
                : step === 'camera'
                ? 'Cocokkan outfit pilihanmu sebelum berangkat menjelajah Surabaya'
                : 'Simpan atau bagikan padu padan favoritmu'}
            </p>
          </div>
        </div>

        {step === 'wardrobe' ? (
          <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm p-1 rounded-2xl">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-[12.5px] font-bold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#76D418] text-[#0F1F12] shadow-sm'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* ---------------- WARDROBE VIEW ---------------- */}
      {step === 'wardrobe' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Garment Grid + Upload + Capacity */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-5 shadow-[0_10px_30px_rgba(15,48,18,0.14)] space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {displayedGarments.map((item) => {
                const selected = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    className={`rounded-2xl p-3 flex flex-col items-center justify-between gap-2 transition-all border-2 relative ${
                      selected
                        ? 'bg-[#EBF9E8] border-[#1F8A1C] shadow-sm'
                        : 'bg-[#F4F6F4] border-transparent hover:border-[#1F8A1C]/35'
                    }`}
                  >
                    {selected ? (
                      <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#1F8A1C] text-white flex items-center justify-center shadow-xs">
                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      </span>
                    ) : null}
                    <div className="h-24 w-full flex items-center justify-center">
                      <SGGarmentArt garment={item} className="w-20 h-20" />
                    </div>
                    <div className="text-center w-full">
                      <p className="font-display text-[12.5px] font-extrabold text-[#0F1F12] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#607563]">
                        {item.categoryLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Upload + Capacity row */}
            <div className="pt-2 border-t border-black/8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-12 px-5 rounded-2xl bg-[#EBF9E8] hover:bg-[#DCF4D7] border-2 border-dashed border-[#1F8A1C]/50 text-[#155C14] font-display text-[13px] font-extrabold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                <Upload className="w-4 h-4" />
                Tambahkan Foto Pakaian
              </button>

              <div className="flex-1 max-w-sm">
                <div className="flex items-center justify-between text-[12px] font-bold text-[#344A37] mb-1">
                  <span>Kapasitas lemari</span>
                  <span className="text-[#1F8A1C] tabular-nums">{usedCapacity}/50</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E5E7E6] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${capacityPct}%`,
                      background: 'linear-gradient(90deg, #1F8A1C 0%, #76D418 100%)',
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="h-10 px-4 rounded-xl bg-[#F0F2F0] hover:bg-[#E2F6DF] text-[#155C14] text-[12.5px] font-bold shrink-0"
              >
                {showAll ? 'Ringkas' : `Tampilkan semua (${filteredGarments.length})`}
              </button>
            </div>
          </div>

          {/* Right Sidebar: Outfit Terpilih + Camera preview + Try-On Buttons */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-[0_10px_30px_rgba(15,48,18,0.14)] space-y-4">
            <div>
              <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Outfit Terpilih ({selectedGarments.length})
              </h2>
              <p className="text-[11.5px] text-[#607563] mt-0.5">
                Klik pakaian di kiri untuk menambah atau mengganti item.
              </p>
            </div>

            {selectedGarments.length > 0 ? (
              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                {selectedGarments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#F4FBF3] p-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shadow-xs shrink-0">
                        <SGGarmentArt garment={item} className="w-9 h-9" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-[13px] font-bold text-[#0F1F12] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#607563]">{item.categoryLabel}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className="text-[11px] font-bold text-[#D91B24] hover:underline shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F4F6F4] p-4 text-center text-[12.5px] text-[#607563]">
                Belum ada outfit terpilih.
              </div>
            )}

            {/* Pratinjau kamera box */}
            <div className="relative h-36 rounded-2xl overflow-hidden bg-[#155C14] flex items-center justify-center">
              <img
                src={SG_IMAGES.kotaLamaBuilding}
                alt="Latar Kota Lama Surabaya"
                className="w-full h-full object-cover opacity-55"
              />
              <div className="relative z-10 flex flex-col items-center gap-1.5 text-white text-center px-3">
                <Camera className="w-7 h-7" />
                <span className="font-display text-[12.5px] font-bold">
                  Pratinjau kamera siap digunakan
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setTryOnMode('AR');
                  setStep('camera');
                }}
                className="w-full h-12 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[14px] font-extrabold inline-flex items-center justify-center gap-2 shadow-md"
              >
                <Camera className="w-4 h-4" />
                Lanjut AR Try-On
              </button>
              <button
                type="button"
                onClick={() => {
                  setTryOnMode('AI');
                  setStep('camera');
                }}
                className="w-full h-12 rounded-2xl bg-[#76D418] hover:brightness-105 text-[#0F1F12] font-display text-[14px] font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                Lanjut AI Try-On
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ---------------- CAMERA / TRY-ON VIEW ---------------- */}
      {step === 'camera' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Live Camera + Overlay */}
          <div className="lg:col-span-8 relative min-h-[420px] sm:min-h-[480px] rounded-3xl overflow-hidden bg-[#102612] shadow-2xl border-4 border-white/80">
            <img
              src={SG_IMAGES.kotaLamaBuilding}
              alt="Latar Kota Lama"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] transition-opacity ${
                cameraActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />

            {/* Top badge */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span className="px-3.5 py-1.5 rounded-full bg-[#155C14]/90 text-white font-display text-[12px] font-bold backdrop-blur-xs">
                Mode {tryOnMode} Try-On · {cameraActive ? 'Kamera Aktif' : 'Latar Simulasi Surabaya'}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/90 text-[#155C14] font-display text-[11.5px] font-bold">
                38°C Cerah · Cocok bahan katun
              </span>
            </div>

            {/* Selected outfit floating overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 z-10 pointer-events-none px-4">
              {selectedGarments.slice(0, 3).map((item, i) => (
                <div
                  key={item.id}
                  className="bg-white/85 backdrop-blur-xs rounded-2xl p-2 shadow-xl border border-white/70 transition-transform"
                  style={{
                    transform: i === 0 ? 'translateY(-4px)' : i === 2 ? 'translateY(4px)' : 'none',
                  }}
                >
                  <SGGarmentArt garment={item} className="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
              ))}
            </div>

            {cameraError ? (
              <div className="absolute bottom-4 left-4 right-4 z-10 bg-white/92 backdrop-blur-xs text-[#155C14] text-[12px] font-semibold px-4 py-2 rounded-2xl text-center">
                {cameraError}
              </div>
            ) : null}
          </div>

          {/* Right picker */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-[0_10px_30px_rgba(15,48,18,0.14)] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                  Ganti Outfit Langsung
                </h2>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-8 h-8 rounded-lg bg-[#EBF9E8] text-[#155C14] flex items-center justify-center"
                  title="Unggah foto pakaian"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-[270px] overflow-y-auto pr-1">
                {garments.map((item) => {
                  const selected = selectedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all ${
                        selected
                          ? 'bg-[#EBF9E8] border-[#1F8A1C]'
                          : 'bg-[#F4F6F4] border-transparent'
                      }`}
                    >
                      <SGGarmentArt garment={item} className="w-14 h-14" />
                      <span className="text-[10.5px] font-bold text-[#0F1F12] truncate w-full text-center">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div>
                <div className="flex justify-between text-[11.5px] font-bold text-[#344A37] mb-1">
                  <span>Kapasitas lemari</span>
                  <span className="text-[#1F8A1C] tabular-nums">{usedCapacity}/50</span>
                </div>
                <div className="h-2 rounded-full bg-[#E5E7E6] overflow-hidden">
                  <div className="h-full bg-[#76D418]" style={{ width: `${capacityPct}%` }} />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep('result')}
              className="w-full h-13 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[15px] font-extrabold shadow-lg"
            >
              Lanjutkan
            </button>
          </div>
        </div>
      ) : null}

      {/* ---------------- RESULT VIEW (3 Columns) ---------------- */}
      {step === 'result' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Column 1: Final Look Preview + Other options */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-[0_10px_30px_rgba(15,48,18,0.14)] space-y-4">
            <div className="relative h-72 rounded-2xl overflow-hidden bg-[#EBF9E8] flex flex-col items-center justify-center p-4 gap-1">
              <img
                src={SG_IMAGES.kotaLamaBuilding}
                alt="Latar Surabaya"
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                {selectedGarments.slice(0, 3).map((g) => (
                  <SGGarmentArt key={g.id} garment={g} className="w-20 h-20 drop-shadow-md" />
                ))}
              </div>
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#155C14] text-white text-[11px] font-bold">
                {tryOnMode} Look Ready
              </span>
            </div>

            <div>
              <h3 className="font-display text-[13.5px] font-extrabold text-[#0F1F12] mb-2">
                Opsi Outfit lainnya
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {garments.slice(0, 3).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      toggleSelect(g.id);
                      onToast(`${g.name} disesuaikan ke look`);
                    }}
                    className="rounded-xl bg-[#F4F6F4] hover:bg-[#E2F6DF] p-2 flex items-center justify-center"
                  >
                    <SGGarmentArt garment={g} className="w-12 h-12" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Detail Outfit + Catatan */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-[0_10px_30px_rgba(15,48,18,0.14)] space-y-4">
            <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
              Detail Outfit
            </h2>
            <div className="space-y-2.5">
              {selectedGarments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#F4FBF3] p-3 flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-xs shrink-0">
                    <SGGarmentArt garment={item} className="w-10 h-10" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-[13.5px] font-bold text-[#0F1F12] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11.5px] text-[#607563]">
                      {item.categoryLabel} · Adem untuk wisata luar ruang
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <label className="block space-y-1.5">
              <span className="font-display text-[13px] font-bold text-[#0F1F12]">
                Catatan look (Opsional)
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mis. Dipakai saat foto pagi di Kota Lama & Tugu Pahlawan..."
                className="w-full p-3 rounded-2xl border border-black/15 text-[13px]"
              />
            </label>
          </div>

          {/* Column 3: Hasil look actions + Privasi */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-[0_10px_30px_rgba(15,48,18,0.14)] space-y-3">
            <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
              Hasil look
            </h2>
            <button
              type="button"
              onClick={handleSaveLook}
              className="w-full h-12 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[14px] font-extrabold shadow-md"
            >
              Simpan ke lemari
            </button>
            <button
              type="button"
              onClick={handleShareLook}
              className="w-full h-12 rounded-2xl bg-[#EBF9E8] hover:bg-[#DCF4D7] text-[#155C14] font-display text-[14px] font-extrabold inline-flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Bagikan link
            </button>
            <button
              type="button"
              onClick={() => setStep('wardrobe')}
              className="w-full h-12 rounded-2xl border-2 border-[#1F8A1C]/25 hover:border-[#1F8A1C] text-[#155C14] font-display text-[14px] font-bold"
            >
              Coba Outfit lain
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="w-full h-11 rounded-2xl bg-[#F0F2F0] hover:bg-[#E2F6DF] text-[#344A37] font-display text-[13.5px] font-bold"
            >
              Kembali ke Beranda
            </button>

            <div className="mt-2 rounded-2xl bg-[#F4FBF3] border border-[#1F8A1C]/15 p-3.5 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#1F8A1C] shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-[12px] font-extrabold text-[#155C14]">
                  Privasi Hasil look
                </p>
                <p className="text-[11.5px] text-[#344A37] leading-snug mt-0.5">
                  Foto pakaian dan pratinjau kamera diproses langsung di perangkatmu dan hanya disimpan secara lokal di browser.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
