import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  LogIn,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Ticket,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { generateDocId, type OfficialCategory } from '../data/catalogLoader';
import {
  adminSetUserRole,
  adminUpdateOrderStatus,
  deleteCatalogOverride,
  deleteVoucher,
  fetchAdminKpiCounts,
  fetchAllOrdersAdmin,
  fetchAllUsersAdmin,
  fetchAppSettings,
  fetchCatalogOverrides,
  fetchUsageLogsAdmin,
  fetchVouchers,
  formatFirestoreTimestamp,
  recordUsageLog,
  saveAppSettings,
  seedDefaultVouchers,
  upsertCatalogOverride,
  upsertVoucher,
  type AppSettingsRecord,
  type CatalogOverrideRecord,
  type OrderRecord,
  type OrderStatus,
  type UsageLogRecord,
  type UserProfile,
  type VoucherRecord,
} from '../lib/firestoreService';
import { formatRupiah } from '../utils/format';

type AdminTab = 'overview' | 'orders' | 'catalog' | 'users' | 'logs' | 'vouchers';

interface AdminPageProps {
  officialCount: number;
  onExitAdmin: () => void;
  onCatalogMutated: () => void;
  onVouchersMutated: () => void;
  onToast: (title: string, desc?: string) => void;
}

const CATEGORIES: OfficialCategory[] = [
  'Restoran',
  'Kafe',
  'Bar',
  'Wisata Bahari',
  'Destinasi',
  'Event',
  'Penginapan',
  'Transportasi',
  'Oleh-Oleh',
];

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const AdminPage: React.FC<AdminPageProps> = ({
  officialCount,
  onExitAdmin,
  onCatalogMutated,
  onVouchersMutated,
  onToast,
}) => {
  const { user, profile, authReady, isAdmin, authBusy, signInWithGoogle, switchGoogleAccount } =
    useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  const [kpi, setKpi] = useState({ totalUsers: 0, totalOrders: 0, totalOverrides: 0, totalLogs: 0 });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [overrides, setOverrides] = useState<CatalogOverrideRecord[]>([]);
  const [logs, setLogs] = useState<UsageLogRecord[]>([]);
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [settings, setSettings] = useState<AppSettingsRecord>({
    promoBannerText: 'Promo Spesial Surabaya! Diskon hingga 50% dengan kode SURO-DEST50',
    promoBannerActive: true,
    supportWhatsapp: '+62 819 988 723 61',
    supportEmail: 'suroguidetravel@gmail.com',
  });

  // Filters & forms
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');

  const [catForm, setCatForm] = useState<{
    id?: string;
    name: string;
    cat: OfficialCategory;
    area: string;
    addr: string;
    phone: string;
    price: number;
    desc: string;
    active: boolean;
  }>({
    name: '',
    cat: 'Restoran',
    area: 'Tunjungan',
    addr: '',
    phone: '',
    price: 50000,
    desc: '',
    active: true,
  });

  const [csvImportText, setCsvImportText] = useState('');
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    title: '',
    desc: '',
    discountType: 'flat' as 'flat' | 'percent',
    discountValue: 15000,
    minSpend: 30000,
  });

  const refreshAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [kpiRes, ordRes, usrRes, ovRes, logRes, vchRes, setRes] = await Promise.all([
        fetchAdminKpiCounts(),
        fetchAllOrdersAdmin(200),
        fetchAllUsersAdmin(200),
        fetchCatalogOverrides(),
        fetchUsageLogsAdmin(150),
        fetchVouchers(),
        fetchAppSettings(),
      ]);
      setKpi(kpiRes);
      setOrders(ordRes);
      setUsers(usrRes);
      setOverrides(ovRes);
      setLogs(logRes);
      setVouchers(vchRes);
      if (setRes) setSettings(setRes);
    } catch (err) {
      console.error('Admin load error:', err);
      onToast('Sebagian data gagal dimuat', 'Periksa koneksi atau hak akses Firestore.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, onToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      refreshAll();
    }
  }, [authReady, isAdmin, refreshAll]);

  const metrics = useMemo(() => {
    let paidRevenue = 0;
    let pendingCount = 0;
    let paidCount = 0;
    let usedCount = 0;
    let cancelledCount = 0;
    const byType: Record<string, number> = {};
    for (const o of orders) {
      byType[o.itemType] = (byType[o.itemType] || 0) + 1;
      if (o.status === 'paid' || o.status === 'used') {
        paidRevenue += o.totalAmount;
      }
      if (o.status === 'pending') pendingCount += 1;
      if (o.status === 'paid') paidCount += 1;
      if (o.status === 'used') usedCount += 1;
      if (o.status === 'cancelled') cancelledCount += 1;
    }
    return { paidRevenue, pendingCount, paidCount, usedCount, cancelledCount, byType };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (
        q &&
        !o.bookingCode.toLowerCase().includes(q) &&
        !o.userEmail.toLowerCase().includes(q) &&
        !o.itemTitle.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  if (!authReady) {
    return (
      <div className="min-h-[100dvh] bg-[#F4FBF3] flex items-center justify-center p-6">
        <p className="font-display font-bold text-[#155C14]">Memeriksa sesi admin cloud...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[100dvh] bg-[#DFF9DC] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl border border-[#1F8A1C]/20 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFE1E3] text-[#D91B24] flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display text-[22px] font-extrabold text-[#0F1F12]">
            Akses Admin Dibatasi
          </h1>
          <p className="text-[13px] text-[#4E6151] leading-relaxed">
            {user
              ? `Akun ${user.email} tidak memiliki izin Admin Cloud SuroGuide.`
              : 'Silakan masuk menggunakan akun Google Administrator untuk mengelola katalog, transaksi QRIS, dan data pengguna.'}
          </p>
          <div className="space-y-2.5 pt-1">
            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => switchGoogleAccount()}
                className="w-full min-h-[44px] rounded-2xl bg-[#1F8A1C] text-white font-bold text-[13.5px] inline-flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Ganti ke Akun Admin Google
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => signInWithGoogle()}
                className="w-full min-h-[44px] rounded-2xl bg-[#1F8A1C] text-white font-bold text-[13.5px] inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Masuk dengan Google
              </button>
            )}
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full min-h-[42px] rounded-2xl border border-[#1F8A1C]/30 text-[#155C14] font-bold text-[13px] inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke SuroGuide
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleOrderStatus = async (order: OrderRecord, status: OrderStatus) => {
    await adminUpdateOrderStatus(order.id, status, `Diubah admin ${user.email}`);
    await recordUsageLog(
      { uid: user.uid, email: user.email },
      'ADMIN_ORDER_STATUS',
      `${order.bookingCode} -> ${status}`,
      '/admin'
    );
    onToast(`Status ${order.bookingCode} diubah`, `Menjadi: ${status.toUpperCase()}`);
    refreshAll();
  };

  const handleExportOrdersCsv = () => {
    const header = 'bookingCode,status,itemType,itemTitle,customerName,userEmail,visitDate,qty,totalAmount,paymentMethod';
    const rows = filteredOrders.map((o) =>
      [
        o.bookingCode,
        o.status,
        o.itemType,
        `"${o.itemTitle.replace(/"/g, '""')}"`,
        `"${o.customerName.replace(/"/g, '""')}"`,
        o.userEmail,
        o.visitDate,
        o.qty,
        o.totalAmount,
        o.paymentMethod,
      ].join(',')
    );
    downloadTextFile('suroguide-orders.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
    onToast('CSV pesanan diunduh', `${filteredOrders.length} transaksi.`);
  };

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      kpi,
      orders,
      users,
      overrides,
      vouchers,
      logs,
      settings,
    };
    downloadTextFile(
      `suroguide-cloud-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    onToast('Backup JSON cloud diunduh');
  };

  const handleSaveCatalogItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim() || !catForm.addr.trim()) {
      onToast('Nama dan alamat wajib diisi');
      return;
    }
    const isNew = !catForm.id;
    const id = catForm.id || generateDocId('ov');
    await upsertCatalogOverride(
      {
        id,
        name: catForm.name,
        cat: catForm.cat,
        area: catForm.area,
        addr: catForm.addr,
        phone: catForm.phone,
        price: Number(catForm.price) || 0,
        desc: catForm.desc,
        active: catForm.active,
        updatedBy: user.email || '',
      },
      isNew
    );
    await recordUsageLog(
      { uid: user.uid, email: user.email },
      isNew ? 'ADMIN_CATALOG_ADD' : 'ADMIN_CATALOG_EDIT',
      `${catForm.name} (${catForm.cat})`,
      '/admin'
    );
    setCatForm({
      name: '',
      cat: 'Restoran',
      area: 'Tunjungan',
      addr: '',
      phone: '',
      price: 50000,
      desc: '',
      active: true,
    });
    onCatalogMutated();
    onToast(isNew ? 'Data katalog ditambahkan ke cloud!' : 'Perubahan katalog disimpan');
    refreshAll();
  };

  const handleBulkCsvImport = async () => {
    const lines = csvImportText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      onToast('Tempel baris CSV terlebih dahulu');
      return;
    }
    let added = 0;
    for (const line of lines.slice(0, 50)) {
      const sep = line.includes(';') ? ';' : ',';
      const cols = line.split(sep).map((c) => c.trim());
      if (cols.length < 3) continue;
      const [name, catRaw, addr, areaRaw, phoneRaw, priceRaw] = cols;
      const matchedCat = CATEGORIES.find((c) => c.toLowerCase() === (catRaw || '').toLowerCase()) || 'Restoran';
      await upsertCatalogOverride(
        {
          id: generateDocId('csv'),
          name,
          cat: matchedCat,
          area: areaRaw || 'Surabaya Pusat',
          addr,
          phone: phoneRaw || '',
          price: Number(priceRaw) || 50000,
          active: true,
          updatedBy: user.email || '',
        },
        true
      );
      added += 1;
    }
    setCsvImportText('');
    onCatalogMutated();
    onToast('Impor CSV selesai!', `${added} data baru ditambahkan ke cloud.`);
    refreshAll();
  };

  const handleSaveVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucherForm.code.trim() || !voucherForm.title.trim()) {
      onToast('Kode dan judul voucher wajib diisi');
      return;
    }
    const cleanCode = voucherForm.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const exists = vouchers.some((v) => v.code === cleanCode);
    await upsertVoucher(
      {
        code: cleanCode,
        title: voucherForm.title,
        desc: voucherForm.desc,
        discountType: voucherForm.discountType,
        discountValue: Number(voucherForm.discountValue) || 0,
        minSpend: Number(voucherForm.minSpend) || 0,
        active: true,
      },
      !exists
    );
    setVoucherForm({
      code: '',
      title: '',
      desc: '',
      discountType: 'flat',
      discountValue: 15000,
      minSpend: 30000,
    });
    onVouchersMutated();
    onToast(`Voucher ${cleanCode} tersimpan!`);
    refreshAll();
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Ringkasan', icon: BarChart3 },
    { id: 'orders', label: 'Riwayat Pesanan', icon: Ticket },
    { id: 'catalog', label: 'Katalog Cloud', icon: Database },
    { id: 'users', label: 'Pengguna & Role', icon: Users },
    { id: 'logs', label: 'Log Penggunaan', icon: Activity },
    { id: 'vouchers', label: 'Voucher & Pengaturan', icon: Tag },
  ];

  const maxTypeCount = Math.max(1, ...Object.values(metrics.byType));

  return (
    <div className="min-h-[100dvh] w-full bg-[#F4FBF3] text-[#0F1F12] flex flex-col lg:flex-row">
      {/* Left Fixed Green Sidebar (260px on desktop) */}
      <aside className="w-full lg:w-[260px] bg-[#155C14] text-white shrink-0 flex flex-col p-4 gap-4">
        <div className="flex items-center justify-between lg:block space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#76D418] text-[#0F1F12] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <p className="font-display text-[15px] font-extrabold leading-tight">SuroGuide Cloud</p>
              <p className="text-[11px] text-[#DCF9C2]">Web Admin Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="lg:hidden px-3 py-1.5 rounded-xl bg-white/15 text-[11.5px] font-bold"
          >
            ← Web
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto sg-scroll-x">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-2.5 rounded-xl text-[13px] font-bold flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'bg-[#76D418] text-[#0F1F12]' : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto pt-4 border-t border-white/15 space-y-2.5">
          <div className="text-[11.5px] leading-snug">
            <p className="font-bold truncate">{profile?.displayName || user.displayName}</p>
            <p className="text-white/70 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full min-h-[38px] rounded-xl bg-white/15 hover:bg-white/25 text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Web
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-x-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-[22px] md:text-[26px] font-extrabold text-[#0F1F12]">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-[12.5px] text-[#4E6151]">
              Cloud Firestore aktif · {(officialCount + overrides.length).toLocaleString('id-ID')} total entitas katalog Surabaya
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJsonBackup}
              className="h-9 px-3 rounded-xl bg-white border border-black/10 text-[12px] font-bold text-[#155C14] inline-flex items-center gap-1.5 hover:bg-[#EBF9E8]"
            >
              <Download className="w-3.5 h-3.5" />
              Backup JSON
            </button>
            <button
              type="button"
              onClick={refreshAll}
              disabled={loading}
              className="h-9 px-3.5 rounded-xl bg-[#1F8A1C] text-white text-[12px] font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Segarkan
            </button>
          </div>
        </header>

        {/* ---------------- OVERVIEW ---------------- */}
        {tab === 'overview' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
              {[
                { label: 'Total Pengguna', value: kpi.totalUsers.toLocaleString('id-ID'), sub: `${users.filter((u) => u.role === 'admin').length} admin aktif` },
                { label: 'Total Pesanan', value: kpi.totalOrders.toLocaleString('id-ID'), sub: `${metrics.pendingCount} menunggu bayar` },
                { label: 'Pendapatan Lunas', value: formatRupiah(metrics.paidRevenue), sub: `${metrics.paidCount + metrics.usedCount} tiket terbit` },
                { label: 'Katalog Cloud', value: `${officialCount.toLocaleString('id-ID')} + ${kpi.totalOverrides}`, sub: 'Data resmi + override' },
              ].map((card) => (
                <div key={card.label} className="bg-white rounded-2xl p-4 border border-black/8">
                  <p className="text-[11.5px] font-semibold text-[#607563]">{card.label}</p>
                  <p className="font-display text-[22px] font-extrabold text-[#155C14] tabular-nums mt-1">
                    {card.value}
                  </p>
                  <p className="text-[11px] text-[#4E6151] mt-1">{card.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Transaction by category bar chart */}
              <div className="bg-white rounded-2xl p-5 border border-black/8 space-y-3">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                  Transaksi per Kategori
                </h2>
                {Object.keys(metrics.byType).length === 0 ? (
                  <p className="text-[12.5px] text-[#607563]">Belum ada transaksi tercatat di cloud.</p>
                ) : (
                  <div className="space-y-2.5">
                    {Object.entries(metrics.byType).map(([type, count]) => (
                      <div key={type} className="space-y-1">
                        <div className="flex justify-between text-[12px] font-semibold">
                          <span className="capitalize">{type}</span>
                          <span className="tabular-nums text-[#155C14]">{count}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-[#EBF9E8] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1F8A1C]"
                            style={{ width: `${(count / maxTypeCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Admin Operations */}
              <div className="bg-white rounded-2xl p-5 border border-black/8 space-y-3">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                  Operasional Cepat Cloud
                </h2>
                <div className="grid grid-cols-2 gap-2.5 text-[12.5px]">
                  <div className="p-3 rounded-xl bg-[#DFF7E1] text-[#168020]">
                    <p className="font-bold">Lunas</p>
                    <p className="font-display text-[20px] font-extrabold tabular-nums">{metrics.paidCount}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FEF3C7] text-[#92400E]">
                    <p className="font-bold">Menunggu QRIS</p>
                    <p className="font-display text-[20px] font-extrabold tabular-nums">{metrics.pendingCount}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#E2E8F0] text-[#334155]">
                    <p className="font-bold">Sudah Check-In</p>
                    <p className="font-display text-[20px] font-extrabold tabular-nums">{metrics.usedCount}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FFE1E3] text-[#D91B24]">
                    <p className="font-bold">Dibatalkan</p>
                    <p className="font-display text-[20px] font-extrabold tabular-nums">{metrics.cancelledCount}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await seedDefaultVouchers();
                    onVouchersMutated();
                    onToast('Voucher default disinkronkan!', 'SURO-DEST50, BUS-SURO50, KULINER-SBY');
                    refreshAll();
                  }}
                  className="w-full min-h-[40px] rounded-xl bg-[#EBF9E8] hover:bg-[#DCF9C2] text-[#155C14] text-[12.5px] font-bold"
                >
                  Sinkronkan 3 Voucher Resmi ke Cloud
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* ---------------- ORDERS ---------------- */}
        {tab === 'orders' ? (
          <div className="bg-white rounded-2xl border border-black/8 p-4 space-y-4">
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <div className="flex flex-wrap gap-2 flex-1 min-w-[220px]">
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Cari kode booking, email, nama, atau item..."
                  className="flex-1 min-w-[200px] h-9 px-3 rounded-xl border border-black/15 text-[12.5px]"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | OrderStatus)}
                  className="h-9 px-3 rounded-xl border border-black/15 text-[12.5px] font-semibold bg-white"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Menunggu</option>
                  <option value="paid">Lunas</option>
                  <option value="used">Check-In</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleExportOrdersCsv}
                className="h-9 px-3.5 rounded-xl bg-[#EBF9E8] text-[#155C14] text-[12px] font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 text-[#607563] text-[11px] uppercase">
                    <th className="py-2.5 pr-3">Kode</th>
                    <th className="py-2.5 pr-3">Item</th>
                    <th className="py-2.5 pr-3">Pemesan</th>
                    <th className="py-2.5 pr-3">Total</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 pr-3">Aksi Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#607563]">
                        Tidak ada transaksi yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => (
                      <tr key={o.id} className="align-top">
                        <td className="py-3 pr-3 font-mono font-bold text-[#155C14] whitespace-nowrap">
                          {o.bookingCode}
                          <div className="text-[10px] font-sans text-[#607563] font-normal">
                            {formatFirestoreTimestamp(o.createdAt)}
                          </div>
                        </td>
                        <td className="py-3 pr-3 min-w-[160px]">
                          <p className="font-bold text-[#0F1F12]">{o.itemTitle}</p>
                          <p className="text-[11px] text-[#607563] uppercase">
                            {o.itemType} · {o.visitDate} · {o.qty}×
                          </p>
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold">{o.customerName}</p>
                          <p className="text-[11px] text-[#607563]">{o.userEmail}</p>
                        </td>
                        <td className="py-3 pr-3 font-display font-extrabold tabular-nums whitespace-nowrap">
                          {formatRupiah(o.totalAmount)}
                          <div className="text-[10px] font-sans uppercase text-[#607563] font-bold">
                            {o.paymentMethod}
                          </div>
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold uppercase ${
                              o.status === 'paid'
                                ? 'bg-[#DFF7E1] text-[#168020]'
                                : o.status === 'pending'
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : o.status === 'used'
                                ? 'bg-[#E2E8F0] text-[#334155]'
                                : 'bg-[#FFE1E3] text-[#D91B24]'
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            {o.status === 'pending' ? (
                              <button
                                type="button"
                                onClick={() => handleOrderStatus(o, 'paid')}
                                className="px-2 py-1 rounded-lg bg-[#1F8A1C] text-white text-[11px] font-bold inline-flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                Lunas
                              </button>
                            ) : null}
                            {o.status === 'paid' ? (
                              <button
                                type="button"
                                onClick={() => handleOrderStatus(o, 'used')}
                                className="px-2 py-1 rounded-lg bg-[#155C14] text-white text-[11px] font-bold"
                              >
                                Check-In
                              </button>
                            ) : null}
                            {o.status !== 'cancelled' && o.status !== 'used' ? (
                              <button
                                type="button"
                                onClick={() => handleOrderStatus(o, 'cancelled')}
                                className="px-2 py-1 rounded-lg bg-[#FFE1E3] text-[#D91B24] text-[11px] font-bold inline-flex items-center gap-1"
                              >
                                <XCircle className="w-3 h-3" />
                                Batal
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* ---------------- CATALOG CLOUD ---------------- */}
        {tab === 'catalog' ? (
          <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-5">
            <div className="space-y-4">
              <form
                onSubmit={handleSaveCatalogItem}
                className="bg-white rounded-2xl border border-black/8 p-4 space-y-3"
              >
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#1F8A1C]" />
                  {catForm.id ? 'Edit Data Katalog Cloud' : 'Tambah Data Baru ke Cloud'}
                </h2>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nama Tempat / Usaha"
                  className="w-full h-10 px-3 rounded-xl border border-black/15 text-[13px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={catForm.cat}
                    onChange={(e) => setCatForm((f) => ({ ...f, cat: e.target.value as OfficialCategory }))}
                    className="h-10 px-2.5 rounded-xl border border-black/15 text-[12.5px] bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={catForm.area}
                    onChange={(e) => setCatForm((f) => ({ ...f, area: e.target.value }))}
                    placeholder="Kawasan (cth: Darmo)"
                    className="h-10 px-3 rounded-xl border border-black/15 text-[12.5px]"
                  />
                </div>
                <input
                  type="text"
                  value={catForm.addr}
                  onChange={(e) => setCatForm((f) => ({ ...f, addr: e.target.value }))}
                  placeholder="Alamat Lengkap Surabaya"
                  className="w-full h-10 px-3 rounded-xl border border-black/15 text-[13px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={catForm.phone}
                    onChange={(e) => setCatForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="Telp. (opsional)"
                    className="h-10 px-3 rounded-xl border border-black/15 text-[12.5px]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={catForm.price}
                    onChange={(e) => setCatForm((f) => ({ ...f, price: Number(e.target.value) }))}
                    placeholder="Harga Rp"
                    className="h-10 px-3 rounded-xl border border-black/15 text-[12.5px]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={catForm.desc}
                  onChange={(e) => setCatForm((f) => ({ ...f, desc: e.target.value }))}
                  placeholder="Deskripsi singkat (opsional)"
                  className="w-full p-3 rounded-xl border border-black/15 text-[12.5px]"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 min-h-[40px] rounded-xl bg-[#1F8A1C] text-white font-bold text-[13px]"
                  >
                    {catForm.id ? 'Simpan Perubahan' : 'Simpan ke Cloud'}
                  </button>
                  {catForm.id ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCatForm({
                          name: '',
                          cat: 'Restoran',
                          area: 'Tunjungan',
                          addr: '',
                          phone: '',
                          price: 50000,
                          desc: '',
                          active: true,
                        })
                      }
                      className="px-3 rounded-xl bg-[#F0F2F0] text-[12px] font-bold"
                    >
                      Batal
                    </button>
                  ) : null}
                </div>
              </form>

              <div className="bg-white rounded-2xl border border-black/8 p-4 space-y-2.5">
                <h2 className="font-display text-[14.5px] font-extrabold text-[#0F1F12] flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#1F8A1C]" />
                  Impor CSV Massal (Cloud)
                </h2>
                <p className="text-[11px] text-[#607563]">
                  Format per baris: <code>Nama;Kategori;Alamat;Kawasan;Telp;Harga</code>
                </p>
                <textarea
                  rows={3}
                  value={csvImportText}
                  onChange={(e) => setCsvImportText(e.target.value)}
                  placeholder="Contoh: Depot Suro;Restoran;Jl. Pemuda No.1;Tunjungan;031-123456;45000"
                  className="w-full p-2.5 rounded-xl border border-black/15 font-mono text-[11.5px]"
                />
                <button
                  type="button"
                  onClick={handleBulkCsvImport}
                  className="w-full min-h-[38px] rounded-xl bg-[#155C14] text-white text-[12.5px] font-bold"
                >
                  Impor ke Firestore
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-black/8 p-4 space-y-3">
              <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                Tambahan / Override Cloud ({overrides.length})
              </h2>
              <p className="text-[12px] text-[#607563]">
                Seluruh {officialCount.toLocaleString('id-ID')} data dasar Disbudpar Surabaya dimuat cepat dari bundel resmi. Data di bawah adalah penambahan/pembaruan cloud admin.
              </p>
              {overrides.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-[#607563]">
                  Belum ada tambahan manual di cloud.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {overrides.map((ov) => (
                    <div
                      key={ov.id}
                      className="p-3 rounded-xl border border-black/8 bg-[#FAFDF9] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-[14px] font-bold truncate">{ov.name}</p>
                        <p className="text-[11.5px] text-[#4E6151]">
                          {ov.cat} · {ov.area} · {formatRupiah(ov.price)}
                        </p>
                        <p className="text-[11px] text-[#607563] truncate">{ov.addr}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setCatForm({
                              id: ov.id,
                              name: ov.name,
                              cat: ov.cat,
                              area: ov.area,
                              addr: ov.addr,
                              phone: ov.phone || '',
                              price: ov.price,
                              desc: ov.desc || '',
                              active: ov.active,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#EBF9E8] text-[#155C14] text-[11px] font-bold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCatalogOverride(ov.id);
                            onCatalogMutated();
                            onToast('Data cloud dihapus', ov.name);
                            refreshAll();
                          }}
                          className="p-1.5 rounded-lg bg-[#FFE1E3] text-[#D91B24]"
                          aria-label="Hapus item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* ---------------- USERS ---------------- */}
        {tab === 'users' ? (
          <div className="bg-white rounded-2xl border border-black/8 p-4 overflow-x-auto">
            <table className="w-full text-left text-[12.5px] border-collapse">
              <thead>
                <tr className="border-b border-black/10 text-[#607563] text-[11px] uppercase">
                  <th className="py-2.5 pr-3">Pengguna</th>
                  <th className="py-2.5 pr-3">Role</th>
                  <th className="py-2.5 pr-3">Paket</th>
                  <th className="py-2.5 pr-3">S-Poin / SuroPay</th>
                  <th className="py-2.5 pr-3">Pesanan</th>
                  <th className="py-2.5">Aksi Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6">
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-[#0F1F12]">{u.displayName}</p>
                      <p className="text-[11px] text-[#607563]">{u.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold uppercase ${
                          u.role === 'admin'
                            ? 'bg-[#DCF9C2] text-[#155C14]'
                            : 'bg-[#F0F2F0] text-[#344A37]'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-3 uppercase font-semibold text-[11.5px]">{u.activePlanId}</td>
                    <td className="py-3 pr-3 tabular-nums">
                      <p className="font-semibold">{u.poin.toLocaleString('id-ID')} poin</p>
                      <p className="text-[11px] text-[#607563]">{formatRupiah(u.saldo)}</p>
                    </td>
                    <td className="py-3 pr-3 tabular-nums font-bold">{u.totalOrders}</td>
                    <td className="py-3">
                      {u.uid === user.uid ? (
                        <span className="text-[11px] text-[#607563]">Akun Anda</span>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            const nextRole = u.role === 'admin' ? 'user' : 'admin';
                            await adminSetUserRole(u.uid, nextRole);
                            onToast(`Role ${u.email} diubah`, `Sekarang: ${nextRole}`);
                            refreshAll();
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#EBF9E8] text-[#155C14] text-[11px] font-bold"
                        >
                          Jadikan {u.role === 'admin' ? 'User' : 'Admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* ---------------- USAGE LOGS ---------------- */}
        {tab === 'logs' ? (
          <div className="bg-white rounded-2xl border border-black/8 p-4 overflow-x-auto">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="border-b border-black/10 text-[#607563] text-[11px] uppercase">
                  <th className="py-2 pr-3">Waktu</th>
                  <th className="py-2 pr-3">Aksi</th>
                  <th className="py-2 pr-3">Akun</th>
                  <th className="py-2 pr-3">Detail</th>
                  <th className="py-2">Halaman</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#607563]">
                      Belum ada aktivitas tercatat.
                    </td>
                  </tr>
                ) : (
                  logs.map((lg) => (
                    <tr key={lg.id}>
                      <td className="py-2.5 pr-3 whitespace-nowrap text-[#607563]">
                        {formatFirestoreTimestamp(lg.createdAt)}
                      </td>
                      <td className="py-2.5 pr-3 font-mono font-bold text-[#155C14] whitespace-nowrap">
                        {lg.action}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">{lg.actorEmail}</td>
                      <td className="py-2.5 pr-3">{lg.detail}</td>
                      <td className="py-2.5 text-[#607563] font-mono">{lg.path}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* ---------------- VOUCHERS & SETTINGS ---------------- */}
        {tab === 'vouchers' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-black/8 p-4 space-y-4">
              <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                Kelola Voucher Cloud ({vouchers.length})
              </h2>
              <form onSubmit={handleSaveVoucher} className="space-y-2.5 pb-3 border-b border-black/8">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={voucherForm.code}
                    onChange={(e) => setVoucherForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="KODE (cth: SBYHEMAT)"
                    className="h-9 px-3 rounded-xl border border-black/15 font-mono text-[12px]"
                  />
                  <select
                    value={voucherForm.discountType}
                    onChange={(e) =>
                      setVoucherForm((f) => ({ ...f, discountType: e.target.value as 'flat' | 'percent' }))
                    }
                    className="h-9 px-2.5 rounded-xl border border-black/15 text-[12px] bg-white"
                  >
                    <option value="flat">Potongan Rp</option>
                    <option value="percent">Diskon %</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={voucherForm.title}
                  onChange={(e) => setVoucherForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Judul promo voucher"
                  className="w-full h-9 px-3 rounded-xl border border-black/15 text-[12.5px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={voucherForm.discountValue}
                    onChange={(e) => setVoucherForm((f) => ({ ...f, discountValue: Number(e.target.value) }))}
                    placeholder="Nilai diskon"
                    className="h-9 px-3 rounded-xl border border-black/15 text-[12.5px]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={voucherForm.minSpend}
                    onChange={(e) => setVoucherForm((f) => ({ ...f, minSpend: Number(e.target.value) }))}
                    placeholder="Min. transaksi Rp"
                    className="h-9 px-3 rounded-xl border border-black/15 text-[12.5px]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[38px] rounded-xl bg-[#1F8A1C] text-white text-[12.5px] font-bold"
                >
                  Simpan Voucher
                </button>
              </form>

              <div className="space-y-2">
                {vouchers.map((v) => (
                  <div
                    key={v.code}
                    className="p-3 rounded-xl bg-[#F4FBF3] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-extrabold text-[12.5px] text-[#155C14]">{v.code}</p>
                      <p className="text-[12px] font-semibold truncate">{v.title}</p>
                      <p className="text-[11px] text-[#607563]">
                        {v.discountType === 'percent' ? `${v.discountValue}%` : formatRupiah(v.discountValue)} · Min {formatRupiah(v.minSpend)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await upsertVoucher({ ...v, active: !v.active }, false);
                          onVouchersMutated();
                          refreshAll();
                        }}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-bold ${
                          v.active ? 'bg-[#DFF7E1] text-[#168020]' : 'bg-[#FFE1E3] text-[#D91B24]'
                        }`}
                      >
                        {v.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteVoucher(v.code);
                          onVouchersMutated();
                          refreshAll();
                        }}
                        className="p-1 rounded-lg bg-[#FFE1E3] text-[#D91B24]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-black/8 p-4 space-y-3 h-fit">
              <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-[#1F8A1C]" />
                Pengaturan Operasional
              </h2>
              <label className="block space-y-1">
                <span className="text-[12px] font-bold text-[#344A37]">Teks Banner Promo</span>
                <input
                  type="text"
                  value={settings.promoBannerText}
                  onChange={(e) => setSettings((s) => ({ ...s, promoBannerText: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-black/15 text-[12.5px]"
                />
              </label>
              <label className="flex items-center gap-2 text-[12.5px] font-semibold">
                <input
                  type="checkbox"
                  checked={settings.promoBannerActive}
                  onChange={(e) => setSettings((s) => ({ ...s, promoBannerActive: e.target.checked }))}
                />
                Aktifkan banner promo
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-bold text-[#344A37]">WhatsApp Dukungan</span>
                <input
                  type="text"
                  value={settings.supportWhatsapp}
                  onChange={(e) => setSettings((s) => ({ ...s, supportWhatsapp: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-black/15 text-[12.5px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-bold text-[#344A37]">Email Dukungan</span>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => setSettings((s) => ({ ...s, supportEmail: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-black/15 text-[12.5px]"
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  await saveAppSettings({
                    promoBannerText: settings.promoBannerText,
                    promoBannerActive: settings.promoBannerActive,
                    supportWhatsapp: settings.supportWhatsapp,
                    supportEmail: settings.supportEmail,
                  });
                  onToast('Pengaturan cloud disimpan!');
                }}
                className="w-full min-h-[42px] rounded-xl bg-[#1F8A1C] text-white font-bold text-[13px]"
              >
                Simpan Pengaturan Cloud
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};
