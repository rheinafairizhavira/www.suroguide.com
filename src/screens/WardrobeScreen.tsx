import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CloudSun,
  RotateCcw,
  Sparkles,
  Trash2,
  Video,
  VideoOff,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { OutfitIllustration } from '../components/OutfitIllustration';
import {
  DESTINATIONS,
  OUTFIT_ITEMS,
  WEATHER_OPTIONS,
} from '../data/surabayaData';
import type {
  OutfitItem,
  WardrobeCapture,
  WeatherCondition,
} from '../types';

interface WardrobeScreenProps {
  initialDestinationId?: string;
  collection: WardrobeCapture[];
  onSaveCapture: (capture: Omit<WardrobeCapture, 'id'>) => void;
  onDeleteCapture: (id: string) => void;
}

export const WardrobeScreen: React.FC<WardrobeScreenProps> = ({
  initialDestinationId,
  collection,
  onSaveCapture,
  onDeleteCapture,
}) => {
  const defaultDest =
    DESTINATIONS.find((d) => d.id === initialDestinationId) || DESTINATIONS[1];

  const [selectedDestId, setSelectedDestId] = useState(defaultDest.id);
  const [selectedWeather, setSelectedWeather] = useState<WeatherCondition>(
    defaultDest.weatherFit
  );
  const [arActive, setArActive] = useState(false);
  const [arOutfit, setArOutfit] = useState<OutfitItem>(
    OUTFIT_ITEMS.find((o) => o.id === defaultDest.recommendedOutfitId) ||
      OUTFIT_ITEMS[0]
  );
  const [scale, setScale] = useState(1);
  const [flashing, setFlashing] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState<OutfitItem | null>(null);
  const [useRealCamera, setUseRealCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const selectedDest =
    DESTINATIONS.find((d) => d.id === selectedDestId) || DESTINATIONS[0];
  const weatherMeta =
    WEATHER_OPTIONS.find((w) => w.id === selectedWeather) || WEATHER_OPTIONS[0];

  const recommendedOutfit =
    OUTFIT_ITEMS.find((o) => o.weatherFit === selectedWeather) ||
    OUTFIT_ITEMS.find((o) => o.id === selectedDest.recommendedOutfitId) ||
    OUTFIT_ITEMS[0];

  const otherOutfits = OUTFIT_ITEMS.filter((o) => o.id !== recommendedOutfit.id);

  // Sync when destination prop changes
  useEffect(() => {
    if (initialDestinationId) {
      const target = DESTINATIONS.find((d) => d.id === initialDestinationId);
      if (target) {
        setSelectedDestId(target.id);
        setSelectedWeather(target.weatherFit);
      }
    }
  }, [initialDestinationId]);

  // Real camera stream cleanup
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setUseRealCamera(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const toggleRealCamera = async () => {
    setCameraError(null);
    if (useRealCamera) {
      stopCamera();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Perangkat tidak mendukung kamera langsung — memakai latar simulasi.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setUseRealCamera(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Izin kamera belum aktif — tetap bisa mencoba dengan mode simulasi AR.');
      setUseRealCamera(false);
    }
  };

  useEffect(() => {
    if (useRealCamera && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [useRealCamera, arActive]);

  const openARMode = (outfit: OutfitItem) => {
    setArOutfit(outfit);
    setCapturedPreview(null);
    setScale(1);
    setCameraError(null);
    setArActive(true);
  };

  const closeARMode = () => {
    stopCamera();
    setArActive(false);
    setCapturedPreview(null);
  };

  const handleCapture = () => {
    setFlashing(true);
    window.setTimeout(() => {
      setFlashing(false);
      setCapturedPreview(arOutfit);
    }, 240);
  };

  const handleSaveCaptured = () => {
    if (!capturedPreview) return;
    onSaveCapture({
      outfitId: capturedPreview.id,
      outfitName: capturedPreview.name,
      destinationName: selectedDest.shortName,
      weatherLabel: `${weatherMeta.label} · ${weatherMeta.temp}`,
      savedAt: 'Baru saja',
      primaryColor: capturedPreview.primaryColor,
      secondaryColor: capturedPreview.secondaryColor,
      accentColor: capturedPreview.accentColor,
      silhouette: capturedPreview.silhouette,
    });
    setCapturedPreview(null);
    closeARMode();
  };

  // Full-screen AR Try-On View
  if (arActive) {
    return (
      <div className="h-full w-full relative bg-[#0D1A20] text-white flex flex-col overflow-hidden sg-screen-enter">
        {/* Background: real camera stream or stylized Surabaya destination backdrop */}
        {useRealCamera ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
          />
        ) : (
          <img
            src={selectedDest.imageUrl || DESTINATIONS[1].imageUrl}
            alt={selectedDest.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,22,28,0.72) 0%, rgba(9,22,28,0.2) 45%, rgba(9,22,28,0.88) 100%)',
          }}
        />

        {/* AR Frame Guides */}
        <div className="absolute inset-x-10 top-24 bottom-48 border border-white/25 rounded-[36px] pointer-events-none">
          <div className="absolute -top-px -left-px w-7 h-7 border-t-[3px] border-l-[3px] border-[#FFD18B] rounded-tl-3xl" />
          <div className="absolute -top-px -right-px w-7 h-7 border-t-[3px] border-r-[3px] border-[#FFD18B] rounded-tr-3xl" />
          <div className="absolute -bottom-px -left-px w-7 h-7 border-b-[3px] border-l-[3px] border-[#FFD18B] rounded-bl-3xl" />
          <div className="absolute -bottom-px -right-px w-7 h-7 border-b-[3px] border-r-[3px] border-[#FFD18B] rounded-br-3xl" />
        </div>

        {/* Top AR Controls */}
        <div className="relative z-20 px-4 pt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={closeARMode}
            aria-label="Tutup kamera AR"
            className="w-11 h-11 rounded-2xl bg-black/45 backdrop-blur-md flex items-center justify-center border border-white/15"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <p className="text-[11px] font-semibold text-white/80">Simulasi AR Try-On</p>
            <p className="text-[13px] font-bold truncate">{selectedDest.shortName}</p>
          </div>

          <button
            type="button"
            onClick={toggleRealCamera}
            aria-label={useRealCamera ? 'Matikan kamera asli' : 'Aktifkan kamera asli'}
            className="w-11 h-11 rounded-2xl bg-black/45 backdrop-blur-md flex items-center justify-center border border-white/15"
          >
            {useRealCamera ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>
        </div>

        {cameraError ? (
          <div className="relative z-20 mx-5 mt-2 px-3 py-2 rounded-xl bg-black/60 text-[11.5px] text-amber-200 text-center">
            {cameraError}
          </div>
        ) : null}

        {/* Outfit Overlay in Center */}
        <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none">
          <div
            className="transition-transform duration-150 drop-shadow-2xl"
            style={{ transform: `scale(${scale})` }}
          >
            <OutfitIllustration
              primaryColor={arOutfit.primaryColor}
              secondaryColor={arOutfit.secondaryColor}
              accentColor={arOutfit.accentColor}
              silhouette={arOutfit.silhouette}
              className="w-[180px] h-[285px]"
            />
          </div>
        </div>

        {/* Bottom AR Controls */}
        <div className="relative z-20 px-4 pb-6 pb-safe space-y-3">
          {/* Scale controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.1).toFixed(2))))}
              aria-label="Perkecil outfit"
              className="w-9 h-9 rounded-full bg-white/18 backdrop-blur-md flex items-center justify-center"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[11.5px] font-semibold tabular-nums text-white/90 min-w-[44px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(1.25, Number((s + 0.1).toFixed(2))))}
              aria-label="Perbesar outfit"
              className="w-9 h-9 rounded-full bg-white/18 backdrop-blur-md flex items-center justify-center"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setScale(1)}
              aria-label="Reset ukuran"
              className="w-9 h-9 rounded-full bg-white/18 backdrop-blur-md flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick outfit switcher */}
          <div className="flex gap-2 sg-scroll-x pb-1">
            {OUTFIT_ITEMS.map((item) => {
              const active = item.id === arOutfit.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setArOutfit(item)}
                  className="px-3 py-2 rounded-2xl shrink-0 text-left border transition-all"
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.95)' : 'rgba(15,33,40,0.65)',
                    borderColor: active ? '#FFFFFF' : 'rgba(255,255,255,0.2)',
                    color: active ? '#0F2128' : '#FFFFFF',
                  }}
                >
                  <p className="text-[11.5px] font-bold whitespace-nowrap">{item.styleTag}</p>
                </button>
              );
            })}
          </div>

          {/* Shutter button */}
          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              onClick={handleCapture}
              aria-label="Ambil foto AR"
              className="w-[68px] h-[68px] rounded-full border-4 border-white bg-white/25 flex items-center justify-center transition-transform active:scale-90"
            >
              <span className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                <Camera className="w-5 h-5" style={{ color: 'var(--sg-primary)' }} />
              </span>
            </button>
          </div>
        </div>

        {/* Camera Flash */}
        {flashing ? (
          <div className="absolute inset-0 z-40 bg-white sg-flash pointer-events-none" />
        ) : null}

        {/* Captured Photo Preview Overlay */}
        {capturedPreview ? (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5">
            <div className="sg-sheet-enter w-full rounded-3xl bg-white text-[#0F2128] p-5 space-y-4 shadow-2xl">
              <div className="rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #E4F0F2 0%, #F4F7F8 100%)' }}>
                <OutfitIllustration
                  primaryColor={capturedPreview.primaryColor}
                  secondaryColor={capturedPreview.secondaryColor}
                  accentColor={capturedPreview.accentColor}
                  silhouette={capturedPreview.silhouette}
                  className="w-28 h-44"
                />
                <p className="text-[11.5px] font-semibold mt-1" style={{ color: 'var(--sg-ink-muted)' }}>
                  {selectedDest.shortName} · {weatherMeta.label}
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-display text-[17px] font-extrabold">
                  {capturedPreview.name}
                </h3>
                <p className="text-[12.5px] mt-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                  Foto AR siap disimpan ke koleksi wardrobe profilmu.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCapturedPreview(null)}
                  className="min-h-[46px] rounded-xl border text-[13px] font-bold"
                  style={{ borderColor: 'var(--sg-border-strong)' }}
                >
                  Foto Ulang
                </button>
                <button
                  type="button"
                  onClick={handleSaveCaptured}
                  className="min-h-[46px] rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
                >
                  <Check className="w-4 h-4" />
                  Simpan Koleksi
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col sg-screen-enter">
      {/* Header */}
      <header className="px-5 pt-4 pb-3 shrink-0">
        <h1 className="font-display text-[20px] font-extrabold tracking-tight" style={{ color: 'var(--sg-ink)' }}>
          AR Digital Wardrobe
        </h1>
        <p className="text-[12px]" style={{ color: 'var(--sg-ink-muted)' }}>
          Rekomendasi outfit pas cuaca dan destinasi Surabaya
        </p>
      </header>

      <div className="flex-1 sg-scroll px-5 pb-6 space-y-4">
        {/* Destination & Weather Selector */}
        <section
          className="rounded-3xl p-4 bg-white border space-y-3"
          style={{ borderColor: 'var(--sg-border)' }}
        >
          <div>
            <label htmlFor="wr-dest" className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
              Pilih destinasi tujuan
            </label>
            <select
              id="wr-dest"
              value={selectedDestId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedDestId(nextId);
                const match = DESTINATIONS.find((d) => d.id === nextId);
                if (match) setSelectedWeather(match.weatherFit);
              }}
              className="w-full min-h-[44px] px-3 rounded-xl border bg-white text-[13px] font-semibold"
              style={{ borderColor: 'var(--sg-border-strong)', color: 'var(--sg-ink)' }}
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName} ({d.district})
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-[12px] font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
              <CloudSun className="w-3.5 h-3.5" style={{ color: 'var(--sg-accent)' }} />
              Kondisi cuaca
            </p>
            <div className="grid grid-cols-2 gap-2">
              {WEATHER_OPTIONS.map((w) => {
                const active = selectedWeather === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedWeather(w.id)}
                    className="min-h-[40px] px-3 rounded-xl text-[12px] font-semibold flex items-center justify-between transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--sg-primary)' : 'var(--sg-surface-muted)',
                      color: active ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                    }}
                  >
                    <span className="truncate">{w.label}</span>
                    <span className="tabular-nums opacity-85 ml-1">{w.temp}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Primary Recommended Outfit Card */}
        <section
          className="rounded-3xl p-4 bg-white border space-y-4"
          style={{ borderColor: 'var(--sg-border)', boxShadow: 'var(--sg-shadow-card)' }}
        >
          <div className="flex gap-3.5 items-center">
            <div
              className="w-[104px] h-[142px] rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(155deg, #E8F2F4 0%, #F7F9FA 100%)' }}
            >
              <OutfitIllustration
                primaryColor={recommendedOutfit.primaryColor}
                secondaryColor={recommendedOutfit.secondaryColor}
                accentColor={recommendedOutfit.accentColor}
                silhouette={recommendedOutfit.silhouette}
                className="w-20 h-32"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold flex items-center gap-1" style={{ color: 'var(--sg-accent)' }}>
                <Sparkles className="w-3.5 h-3.5" />
                Paling cocok hari ini
              </p>
              <h2 className="font-display text-[16px] font-extrabold leading-snug mt-0.5" style={{ color: 'var(--sg-ink)' }}>
                {recommendedOutfit.name}
              </h2>
              <p className="text-[12px] leading-relaxed mt-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                {recommendedOutfit.summary}
              </p>
            </div>
          </div>

          <ul className="space-y-1.5 text-[12.5px]" style={{ color: 'var(--sg-ink-secondary)' }}>
            {recommendedOutfit.pieces.map((p) => (
              <li key={p} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: 'var(--sg-primary)' }} />
                <span>{p}</span>
              </li>
            ))}
          </ul>

          <p className="text-[12px] rounded-xl p-3 leading-snug" style={{ backgroundColor: 'var(--sg-surface-tint)', color: 'var(--sg-ink-secondary)' }}>
            <strong style={{ color: 'var(--sg-primary)' }}>Tips gaya:</strong> {recommendedOutfit.tip}
          </p>

          <button
            type="button"
            onClick={() => openARMode(recommendedOutfit)}
            className="w-full min-h-[48px] rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
            style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
          >
            <Camera className="w-4.5 h-4.5" />
            Coba dengan AR
          </button>
        </section>

        {/* Other Outfit Options */}
        <section>
          <h2 className="font-display text-[15px] font-bold mb-2.5" style={{ color: 'var(--sg-ink)' }}>
            Inspirasi lainnya
          </h2>
          <div className="flex gap-2.5 sg-scroll-x -mx-5 px-5 pb-1">
            {otherOutfits.map((outfit) => (
              <button
                key={outfit.id}
                type="button"
                onClick={() => openARMode(outfit)}
                className="w-[152px] shrink-0 rounded-2xl p-3 bg-white border text-left transition-transform active:scale-[0.97]"
                style={{ borderColor: 'var(--sg-border)' }}
              >
                <div
                  className="h-[100px] rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--sg-bg)' }}
                >
                  <OutfitIllustration
                    primaryColor={outfit.primaryColor}
                    secondaryColor={outfit.secondaryColor}
                    accentColor={outfit.accentColor}
                    silhouette={outfit.silhouette}
                    className="w-16 h-24"
                  />
                </div>
                <p className="text-[11px] font-semibold mt-2" style={{ color: 'var(--sg-accent)' }}>
                  {outfit.styleTag}
                </p>
                <p className="font-display text-[12.5px] font-bold leading-snug line-clamp-2 mt-0.5" style={{ color: 'var(--sg-ink)' }}>
                  {outfit.name}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Saved Wardrobe Collection */}
        <section>
          <div className="flex items-baseline justify-between mb-2">
            <h2 className="font-display text-[15px] font-bold" style={{ color: 'var(--sg-ink)' }}>
              Koleksi tersimpan
            </h2>
            <span className="text-[12px] tabular-nums" style={{ color: 'var(--sg-ink-muted)' }}>
              {collection.length} look
            </span>
          </div>

          {collection.length === 0 ? (
            <div className="rounded-2xl p-5 bg-white border text-center" style={{ borderColor: 'var(--sg-border)' }}>
              <p className="text-[12.5px]" style={{ color: 'var(--sg-ink-muted)' }}>
                Belum ada foto AR tersimpan. Ketuk &ldquo;Coba dengan AR&rdquo; untuk memulai.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {collection.map((cap) => (
                <div
                  key={cap.id}
                  className="rounded-2xl p-3 bg-white border relative"
                  style={{ borderColor: 'var(--sg-border)' }}
                >
                  <button
                    type="button"
                    onClick={() => onDeleteCapture(cap.id)}
                    aria-label={`Hapus ${cap.outfitName}`}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 border flex items-center justify-center"
                    style={{ borderColor: 'var(--sg-border)', color: 'var(--sg-ink-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div
                    className="h-[104px] rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'var(--sg-bg)' }}
                  >
                    <OutfitIllustration
                      primaryColor={cap.primaryColor}
                      secondaryColor={cap.secondaryColor}
                      accentColor={cap.accentColor}
                      silhouette={cap.silhouette}
                      className="w-16 h-24"
                    />
                  </div>
                  <p className="font-display text-[12.5px] font-bold truncate mt-2" style={{ color: 'var(--sg-ink)' }}>
                    {cap.outfitName}
                  </p>
                  <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--sg-ink-muted)' }}>
                    {cap.destinationName} · {cap.savedAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
