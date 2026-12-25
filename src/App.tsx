/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Smartphone } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineBanner } from './components/OfflineBanner';
import { SGAIChatFab } from './components/sg/SGAIChatFab';
import { SGCheckoutModal, type CheckoutItem } from './components/sg/SGCheckoutModal';
import { SGFooter } from './components/sg/SGFooter';
import { SGModals, type ActiveModalType } from './components/sg/SGModals';
import { SGMyOrdersModal } from './components/sg/SGMyOrdersModal';
import { SGTopBar } from './components/sg/SGTopBar';
import { FirebaseProvider, mapCloudPlanToUi, useAuth } from './context/AuthContext';
import {
  loadOfficialCatalog,
  mapCategoryToOrderType,
  type CatalogPlace,
} from './data/catalogLoader';
import {
  DEFAULT_SUROPAY_TX,
  DEFAULT_TIMELINE,
  SG_IMAGES,
  TRAVEL_PLACES,
  WARDROBE_GARMENTS,
  type HotelItem,
  type InvoiceBreakdown,
  type SGPageId,
  type SavedLook,
  type SuroPayTx,
  type TimelineStop,
  type TravelPlace,
  type WardrobeGarment,
} from './data/figmaData';
import {
  fetchCatalogOverrides,
  fetchVouchers,
  type OrderRecord,
  type VoucherRecord,
} from './lib/firestoreService';
import { AROutfitPage } from './pages/AROutfitPage';
import { AdminPage } from './pages/AdminPage';
import { BerandaPage } from './pages/BerandaPage';
import { MobileAppView } from './pages/MobileAppView';
import { SmartBudgetPage } from './pages/SmartBudgetPage';
import { SmartItineraryPage } from './pages/SmartItineraryPage';
import { SmartTravelPage } from './pages/SmartTravelPage';
import { formatRupiah } from './utils/format';

const STORAGE_KEY = 'suroguide_figma_state_v2';

type RouteMode = 'desktop' | 'mobile' | 'admin';

interface PersistedState {
  spoin: number;
  claimedCodes: string[];
  suroPayBalance: number;
  suroPayTx: SuroPayTx[];
  timeline: TimelineStop[];
  garments: WardrobeGarment[];
  savedLooks: SavedLook[];
  activeInvoice: InvoiceBreakdown | null;
  activePlanId: 'free' | 'pass3' | 'pass7' | 'monthly';
}

const DEFAULT_STATE: PersistedState = {
  spoin: 1866,
  claimedCodes: ['SURO-DEST50'],
  suroPayBalance: 900000,
  suroPayTx: DEFAULT_SUROPAY_TX,
  timeline: DEFAULT_TIMELINE,
  garments: WARDROBE_GARMENTS,
  savedLooks: [],
  activeInvoice: null,
  activePlanId: 'free',
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      spoin: typeof parsed.spoin === 'number' ? parsed.spoin : DEFAULT_STATE.spoin,
      claimedCodes: Array.isArray(parsed.claimedCodes)
        ? parsed.claimedCodes
        : DEFAULT_STATE.claimedCodes,
      suroPayBalance:
        typeof parsed.suroPayBalance === 'number'
          ? parsed.suroPayBalance
          : DEFAULT_STATE.suroPayBalance,
      suroPayTx: Array.isArray(parsed.suroPayTx)
        ? parsed.suroPayTx
        : DEFAULT_STATE.suroPayTx,
      timeline:
        Array.isArray(parsed.timeline) && parsed.timeline.length > 0
          ? parsed.timeline
          : DEFAULT_STATE.timeline,
      garments:
        Array.isArray(parsed.garments) && parsed.garments.length > 0
          ? parsed.garments
          : DEFAULT_STATE.garments,
      savedLooks: Array.isArray(parsed.savedLooks)
        ? parsed.savedLooks
        : DEFAULT_STATE.savedLooks,
      activeInvoice: parsed.activeInvoice ?? null,
      activePlanId:
        parsed.activePlanId === 'pass3' ||
        parsed.activePlanId === 'pass7' ||
        parsed.activePlanId === 'monthly'
          ? parsed.activePlanId
          : 'free',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getRouteMode(): RouteMode {
  if (typeof window === 'undefined') return 'desktop';
  const p = window.location.pathname;
  if (p.startsWith('/admin')) return 'admin';
  if (p.startsWith('/mobile')) return 'mobile';
  return 'desktop';
}

function parsePriceNumber(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

interface ToastItem {
  id: number;
  title: string;
  desc?: string;
}

function SuroGuideShell() {
  const { profile } = useAuth();
  const [routeMode, setRouteMode] = useState<RouteMode>(getRouteMode);
  const [activePage, setActivePage] = useState<SGPageId>('home');
  const [travelPlaceId, setTravelPlaceId] = useState<string | undefined>(undefined);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [checkoutItem, setCheckoutItem] = useState<CheckoutItem | null>(null);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<ToastItem | null>(null);

  // Official 1,543 Surabaya records + Cloud overrides + Vouchers
  const [baseOfficialPlaces, setBaseOfficialPlaces] = useState<CatalogPlace[]>([]);
  const [cloudOverrides, setCloudOverrides] = useState<CatalogPlace[]>([]);
  const [officialAreas, setOfficialAreas] = useState<string[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);

  const loadOverrides = useCallback(async () => {
    try {
      const ovs = await fetchCatalogOverrides();
      setCloudOverrides(
        ovs.map((o) => ({
          id: o.id,
          name: o.name,
          cat: o.cat,
          area: o.area,
          addr: o.addr,
          phone: o.phone || '',
          price: o.price,
          desc: o.desc,
          active: o.active,
          source: 'override',
        }))
      );
    } catch {
      // Non-fatal fallback to bundled static catalog
    }
  }, []);

  const loadCloudVouchers = useCallback(async () => {
    try {
      const list = await fetchVouchers();
      setVouchers(list);
    } catch {
      // Non-fatal fallback to default vouchers in checkout modal
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const bundle = await loadOfficialCatalog();
        if (!alive) return;
        setBaseOfficialPlaces(bundle.places);
        setOfficialAreas(bundle.areas);
      } catch (err) {
        console.error(err);
      } finally {
        if (alive) setCatalogLoading(false);
      }
    })();
    loadOverrides();
    loadCloudVouchers();
    return () => {
      alive = false;
    };
  }, [loadOverrides, loadCloudVouchers]);

  const mergedOfficialPlaces = useMemo(() => {
    if (cloudOverrides.length === 0) return baseOfficialPlaces;
    const byId = new Map<string, CatalogPlace>();
    for (const p of baseOfficialPlaces) byId.set(p.id, p);
    for (const ov of cloudOverrides) byId.set(ov.id, ov);
    // Show cloud additions first so admin updates are immediately noticeable
    const overridesFirst = cloudOverrides.slice();
    const rest = baseOfficialPlaces.filter((p) => !cloudOverrides.some((ov) => ov.id === p.id));
    return [...overridesFirst, ...rest];
  }, [baseOfficialPlaces, cloudOverrides]);

  const mergedAreas = useMemo(() => {
    const set = new Set<string>(officialAreas);
    for (const ov of cloudOverrides) {
      if (ov.area) set.add(ov.area);
    }
    return Array.from(set).sort();
  }, [officialAreas, cloudOverrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const onPop = () => setRouteMode(getRouteMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const showToast = useCallback((title: string, desc?: string) => {
    const id = Date.now();
    setToast({ id, title, desc });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const switchRoute = useCallback((mode: RouteMode) => {
    const nextPath = mode === 'mobile' ? '/mobile' : mode === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRouteMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateDesktop = (page: SGPageId) => {
    setActivePage(page);
    if (page !== 'travel') setTravelPlaceId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reflect cloud wallet/points/plan when signed in
  const effectiveSpoin = profile ? profile.poin : state.spoin;
  const effectiveSaldo = profile ? profile.saldo : state.suroPayBalance;
  const effectivePlanId = profile ? mapCloudPlanToUi(profile.activePlanId) : state.activePlanId;

  const handleClaimCode = (code: string, title: string) => {
    setState((prev) => {
      if (prev.claimedCodes.includes(code)) return prev;
      return {
        ...prev,
        claimedCodes: [...prev.claimedCodes, code],
      };
    });
    showToast(`Kupon ${title} aktif!`, `Kode ${code} tersimpan di Voucher Kamu.`);
  };

  const handleRedeemPoin = (cost: number, label: string) => {
    setState((prev) => {
      if (prev.spoin < cost) return prev;
      return { ...prev, spoin: prev.spoin - cost };
    });
    showToast('S-Poin berhasil ditukar!', label);
  };

  const handleSelectPlan = (
    planId: 'free' | 'pass3' | 'pass7' | 'monthly',
    title: string,
    price: string
  ) => {
    if (planId === 'free') {
      setState((prev) => ({ ...prev, activePlanId: 'free' }));
      showToast('Paket Gratis aktif', 'Anda dapat upgrade kapan saja.');
      return;
    }
    const unitPrice = parsePriceNumber(price);
    setActiveModal(null);
    setCheckoutItem({
      id: `plan-${planId}`,
      title: `SuroGuide ${title}`,
      subtitle: 'Langganan Premium SuroGuide',
      type: 'premium',
      address: 'Aktivasi Instan di Akun Cloud SuroGuide',
      unitPrice,
      planId,
      defaultQty: 1,
    });
  };

  const handleTopUp = (amount: number) => {
    const newTx: SuroPayTx = {
      id: `sp-${Date.now()}`,
      title: 'Isi saldo SuroPay',
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      amount,
      type: 'topup',
    };
    setState((prev) => ({
      ...prev,
      suroPayBalance: prev.suroPayBalance + amount,
      suroPayTx: [newTx, ...prev.suroPayTx],
    }));
    showToast('Isi saldo berhasil!', `${formatRupiah(amount)} ditambahkan ke SuroPay.`);
  };

  const handleAddPlaceToItinerary = (place: TravelPlace) => {
    const newStop: TimelineStop = {
      id: `tl-${Date.now()}`,
      title: place.name,
      cost: place.price,
      costLabel:
        place.price === 0 ? 'Rp. 0' : formatRupiah(place.price).replace('Rp ', 'Rp. '),
      timeRange: '15.00 - 16.30 WIB',
      category: place.category,
      image: place.image,
      palette: place.palette,
      notes: place.description.slice(0, 72) + '...',
    };
    setState((prev) => ({
      ...prev,
      timeline: [...prev.timeline, newStop],
    }));
    showToast(`${place.name} masuk Itinerary!`, 'Total rute perjalanan otomatis diperbarui.');
  };

  const handleAddOfficialToItinerary = (place: CatalogPlace) => {
    const newStop: TimelineStop = {
      id: `tl-${Date.now()}`,
      title: place.name,
      cost: place.price,
      costLabel: formatRupiah(place.price).replace('Rp ', 'Rp. '),
      timeRange: '17.00 - 18.30 WIB',
      category: place.cat === 'Wisata Bahari' ? 'destinasi' : 'kuliner',
      image: place.image || SG_IMAGES.rawon,
      palette: ['#155C14', '#1F8A1C'],
      notes: place.addr,
    };
    setState((prev) => ({
      ...prev,
      timeline: [...prev.timeline, newStop],
    }));
    showToast(`${place.name} masuk Itinerary!`, `${place.cat} · ${place.area}`);
  };

  const handleBookCuratedPlace = (place: TravelPlace) => {
    setCheckoutItem({
      id: place.id,
      title: place.name,
      type: mapCategoryToOrderType(place.categoryLabel || place.category),
      address: place.address,
      unitPrice: place.price > 0 ? place.price : 25000,
    });
  };

  const handleBookOfficialPlace = (place: CatalogPlace) => {
    setCheckoutItem({
      id: place.id,
      title: place.name,
      type: mapCategoryToOrderType(place.cat),
      address: place.addr,
      phone: place.phone,
      unitPrice: place.price,
    });
  };

  const handleBookHotel = (hotel: HotelItem) => {
    setCheckoutItem({
      id: hotel.id,
      title: hotel.name,
      type: 'hotel',
      address: hotel.address,
      unitPrice: hotel.discountPrice,
    });
  };

  const handleBookEvent = (title: string, price = 50000, venue = 'Kota Surabaya') => {
    setCheckoutItem({
      id: `ev-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}`,
      title,
      type: 'event',
      address: venue,
      unitPrice: price > 0 ? price : 35000,
    });
  };

  const handleResumeOrViewOrder = (order: OrderRecord) => {
    setCheckoutItem({
      id: order.itemId,
      title: order.itemTitle,
      type: order.itemType,
      address: order.itemAddress,
      phone: order.itemPhone,
      unitPrice: order.unitPrice,
      defaultQty: order.qty,
      resumeOrder: order,
    });
  };

  const handleOrderSuccess = (
    order: OrderRecord,
    opts: { earnedPoints: number; suroPayDeducted: number; activatedPlan?: 'free' | 'pass3' | 'pass7' | 'monthly' }
  ) => {
    setState((prev) => {
      const txType: SuroPayTx['type'] =
        order.itemType === 'hotel'
          ? 'hotel'
          : order.itemType === 'event'
          ? 'event'
          : order.itemType === 'transport'
          ? 'transportasi'
          : order.itemType === 'kuliner' || order.itemType === 'kafe' || order.itemType === 'bar'
          ? 'kuliner'
          : 'destinasi';
      const nextTx: SuroPayTx[] =
        opts.suroPayDeducted > 0
          ? [
              {
                id: `sp-${Date.now()}`,
                title: order.itemTitle,
                date: new Date().toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }),
                amount: -opts.suroPayDeducted,
                type: txType,
              },
              ...prev.suroPayTx,
            ]
          : prev.suroPayTx;
      return {
        ...prev,
        spoin: prev.spoin + opts.earnedPoints,
        suroPayBalance: Math.max(0, prev.suroPayBalance - opts.suroPayDeducted),
        suroPayTx: nextTx,
        activePlanId: opts.activatedPlan ?? prev.activePlanId,
      };
    });
  };

  const handleOpenPlaceFromModal = (place: TravelPlace) => {
    setTravelPlaceId(place.id);
    setActivePage('travel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectFooterDestination = (name: string) => {
    const found = TRAVEL_PLACES.find((p) =>
      p.name.toLowerCase().includes(name.toLowerCase().split(' ')[0])
    );
    if (found) {
      setTravelPlaceId(found.id);
    }
    navigateDesktop('travel');
  };

  const voucherBadgeCount = Math.max(6, state.claimedCodes.length, vouchers.length);

  const toastBanner = toast ? (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 left-1/2 z-[70] bg-[#155C14] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/25 flex items-center gap-3 max-w-[92vw] sg-toast-drop"
    >
      <CheckCircle2 className="w-5 h-5 text-[#A3E635] shrink-0" />
      <div className="min-w-0">
        <p className="font-display text-[13.5px] font-bold leading-tight truncate">
          {toast.title}
        </p>
        {toast.desc ? (
          <p className="text-[11.5px] text-white/85 truncate">{toast.desc}</p>
        ) : null}
      </div>
    </div>
  ) : null;

  // ---------------- WEB ADMIN CLOUD ROUTE (/admin) ----------------
  if (routeMode === 'admin') {
    return (
      <>
        <AdminPage
          officialCount={baseOfficialPlaces.length || 1543}
          onExitAdmin={() => switchRoute('desktop')}
          onCatalogMutated={loadOverrides}
          onVouchersMutated={loadCloudVouchers}
          onToast={showToast}
        />
        {toastBanner}
      </>
    );
  }

  // ---------------- MOBILE PWA ROUTE (/mobile) ----------------
  if (routeMode === 'mobile') {
    return (
      <>
        <OfflineBanner />
        <MobileAppView
          spoin={effectiveSpoin}
          voucherCount={voucherBadgeCount}
          suroPayBalance={effectiveSaldo}
          transactions={state.suroPayTx}
          timeline={state.timeline}
          garments={state.garments}
          activeInvoice={state.activeInvoice}
          officialPlaces={mergedOfficialPlaces}
          officialAreas={mergedAreas}
          catalogLoading={catalogLoading}
          onOpenModal={setActiveModal}
          onOpenMyOrders={() => setMyOrdersOpen(true)}
          onAddPlaceToItinerary={handleAddPlaceToItinerary}
          onBookCuratedPlace={handleBookCuratedPlace}
          onBookOfficialPlace={handleBookOfficialPlace}
          onAddOfficialToItinerary={handleAddOfficialToItinerary}
          onBookHotel={handleBookHotel}
          onBookEvent={handleBookEvent}
          onClaimCoupon={handleClaimCode}
          onSwitchToDesktop={() => switchRoute('desktop')}
          onToast={showToast}
        />

        <SGModals
          modal={activeModal}
          onClose={() => setActiveModal(null)}
          spoin={effectiveSpoin}
          suroPayBalance={effectiveSaldo}
          claimedCodes={state.claimedCodes}
          onClaimCode={handleClaimCode}
          onRedeemPoin={handleRedeemPoin}
          onTopUp={handleTopUp}
          onOpenPlace={(p) => handleAddPlaceToItinerary(p)}
          onNavigate={() => switchRoute('desktop')}
          onOpenMobile={() => setActiveModal(null)}
          onOpenMyOrders={() => setMyOrdersOpen(true)}
          officialPlaces={mergedOfficialPlaces}
          onSelectOfficialPlace={handleBookOfficialPlace}
          onToast={showToast}
          activePlanId={effectivePlanId}
          onSelectPlan={handleSelectPlan}
        />

        <SGCheckoutModal
          item={checkoutItem}
          vouchers={vouchers}
          localSuroPayBalance={effectiveSaldo}
          localSpoin={effectiveSpoin}
          onClose={() => setCheckoutItem(null)}
          onOrderSuccess={handleOrderSuccess}
          onOpenMyOrders={() => setMyOrdersOpen(true)}
          onToast={showToast}
        />

        <SGMyOrdersModal
          open={myOrdersOpen}
          onClose={() => setMyOrdersOpen(false)}
          onResumeOrViewOrder={handleResumeOrViewOrder}
        />

        {toastBanner}
      </>
    );
  }

  // ---------------- DESKTOP WEB ROUTE (/) ----------------
  const isFullCanopyPage =
    activePage === 'itinerary' || activePage === 'budget' || activePage === 'ar-outfit';

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#DFF9DC] text-[#0F1F12] relative overflow-x-clip">
      <OfflineBanner />

      <div className="relative flex-1 flex flex-col">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 pointer-events-none overflow-hidden ${
            isFullCanopyPage
              ? 'bottom-0'
              : activePage === 'travel'
              ? 'h-[155px]'
              : 'h-[470px] md:h-[505px]'
          }`}
        >
          <img
            src={SG_IMAGES.canopyHero}
            alt=""
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background: isFullCanopyPage
                ? 'linear-gradient(180deg, rgba(16,66,14,0.72) 0%, rgba(21,92,20,0.48) 55%, rgba(16,66,14,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(16,66,14,0.68) 0%, rgba(21,92,20,0.42) 60%, rgba(22,89,19,0.58) 100%)',
            }}
          />
        </div>

        <SGTopBar
          activePage={activePage}
          onNavigate={navigateDesktop}
          onOpenSearch={() => setActiveModal('search')}
          onOpenPremium={() => setActiveModal('premium')}
          onOpenProfile={() => setActiveModal('profile')}
          onOpenMyOrders={() => setMyOrdersOpen(true)}
          onSwitchToMobile={() => switchRoute('mobile')}
        />

        <div className="lg:hidden relative z-20 px-4 pb-2 flex items-center gap-1.5 sg-scroll-x">
          {(
            [
              { id: 'home', label: 'Beranda' },
              { id: 'travel', label: 'Smart Travel' },
              { id: 'itinerary', label: 'Smart Itinerary' },
              { id: 'budget', label: 'Smart Budget' },
              { id: 'ar-outfit', label: 'AR Outfit' },
            ] as { id: SGPageId; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateDesktop(item.id)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 ${
                activePage === item.id
                  ? 'bg-white text-[#155C14]'
                  : 'bg-white/20 text-white backdrop-blur-xs'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => switchRoute('mobile')}
            className="px-3 py-1.5 rounded-full bg-[#76D418] text-[#0F1F12] text-[12px] font-extrabold whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <Smartphone className="w-3.5 h-3.5" />
            App
          </button>
        </div>

        <main className="relative z-10 flex-1">
          {activePage === 'home' ? (
            <BerandaPage
              spoin={effectiveSpoin}
              voucherCount={voucherBadgeCount}
              onNavigate={navigateDesktop}
              onOpenModal={(m) => setActiveModal(m)}
              onSelectCoupon={(code, title, target) => {
                handleClaimCode(code, title);
                navigateDesktop(target);
              }}
              onSelectHotel={handleBookHotel}
              onSelectEvent={(title, price, venue) => handleBookEvent(title, price, venue)}
              onOpenMobile={() => switchRoute('mobile')}
              onToast={showToast}
            />
          ) : null}

          {activePage === 'travel' ? (
            <SmartTravelPage
              initialPlaceId={travelPlaceId}
              officialPlaces={mergedOfficialPlaces}
              officialAreas={mergedAreas}
              catalogLoading={catalogLoading}
              onBackHome={() => navigateDesktop('home')}
              onAddPlaceToItinerary={handleAddPlaceToItinerary}
              onBookCuratedPlace={handleBookCuratedPlace}
              onBookOfficialPlace={handleBookOfficialPlace}
              onAddOfficialToItinerary={handleAddOfficialToItinerary}
              onToast={showToast}
            />
          ) : null}

          {activePage === 'itinerary' ? (
            <SmartItineraryPage
              timeline={state.timeline}
              onUpdateTimeline={(next) =>
                setState((prev) => ({ ...prev, timeline: next }))
              }
              onSaveAndHome={() => {
                showToast(
                  'Itinerary tersimpan!',
                  `${state.timeline.length} destinasi siap dijelajahi di Surabaya.`
                );
                navigateDesktop('home');
              }}
              onOpenMaps={() => navigateDesktop('travel')}
              onBackHome={() => navigateDesktop('home')}
              onToast={showToast}
            />
          ) : null}

          {activePage === 'budget' ? (
            <SmartBudgetPage
              suroPayBalance={effectiveSaldo}
              transactions={state.suroPayTx}
              activeInvoice={state.activeInvoice}
              onSaveInvoice={(inv) =>
                setState((prev) => ({ ...prev, activeInvoice: inv }))
              }
              onOpenTopUp={() => setActiveModal('suropay')}
              onBackHome={() => navigateDesktop('home')}
              onToast={showToast}
            />
          ) : null}

          {activePage === 'ar-outfit' ? (
            <AROutfitPage
              garments={state.garments}
              onAddGarment={(g) =>
                setState((prev) => ({ ...prev, garments: [g, ...prev.garments] }))
              }
              onSaveLook={(look) =>
                setState((prev) => ({
                  ...prev,
                  savedLooks: [look, ...prev.savedLooks],
                }))
              }
              onBackHome={() => navigateDesktop('home')}
              onToast={showToast}
            />
          ) : null}
        </main>
      </div>

      <SGFooter
        onNavigate={navigateDesktop}
        onSelectDestinationName={handleSelectFooterDestination}
        onOpenMobile={() => switchRoute('mobile')}
        onOpenInfoToast={(title) => showToast(title)}
      />

      <SGAIChatFab />

      <SGModals
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        spoin={effectiveSpoin}
        suroPayBalance={effectiveSaldo}
        claimedCodes={state.claimedCodes}
        onClaimCode={handleClaimCode}
        onRedeemPoin={handleRedeemPoin}
        onTopUp={handleTopUp}
        onOpenPlace={handleOpenPlaceFromModal}
        onNavigate={navigateDesktop}
        onOpenMobile={() => switchRoute('mobile')}
        onOpenMyOrders={() => setMyOrdersOpen(true)}
        officialPlaces={mergedOfficialPlaces}
        onSelectOfficialPlace={handleBookOfficialPlace}
        onToast={showToast}
        activePlanId={effectivePlanId}
        onSelectPlan={handleSelectPlan}
      />

      <SGCheckoutModal
        item={checkoutItem}
        vouchers={vouchers}
        localSuroPayBalance={effectiveSaldo}
        localSpoin={effectiveSpoin}
        onClose={() => setCheckoutItem(null)}
        onOrderSuccess={handleOrderSuccess}
        onOpenMyOrders={() => setMyOrdersOpen(true)}
        onToast={showToast}
      />

      <SGMyOrdersModal
        open={myOrdersOpen}
        onClose={() => setMyOrdersOpen(false)}
        onResumeOrViewOrder={handleResumeOrViewOrder}
      />

      {toastBanner}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <SuroGuideShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
