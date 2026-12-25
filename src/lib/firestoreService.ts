import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  getCountFromServer,
  Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  generateDocId,
  type OfficialCategory,
  type OrderItemType,
} from '../data/catalogLoader';

export type PlanId = 'free' | 'trip3' | 'trip7' | 'monthly';
export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'used';
export type PaymentMethod = 'qris' | 'suropay' | 'va_bca';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  role: 'user' | 'admin';
  poin: number;
  saldo: number;
  activePlanId: PlanId;
  totalOrders: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface OrderRecord {
  id: string;
  bookingCode: string;
  ownerId: string;
  userEmail: string;
  customerName: string;
  customerPhone: string;
  itemType: OrderItemType;
  itemId: string;
  itemTitle: string;
  itemAddress?: string;
  itemPhone?: string;
  visitDate: string;
  qty: number;
  unitPrice: number;
  discount: number;
  voucherCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  notes?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CatalogOverrideRecord {
  id: string;
  name: string;
  cat: OfficialCategory;
  area: string;
  addr: string;
  phone?: string;
  price: number;
  desc?: string;
  active: boolean;
  updatedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface VoucherRecord {
  code: string;
  title: string;
  desc: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  minSpend: number;
  active: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface UsageLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  detail: string;
  path: string;
  createdAt?: Timestamp | null;
}

export interface AppSettingsRecord {
  promoBannerText: string;
  promoBannerActive: boolean;
  supportWhatsapp: string;
  supportEmail: string;
  updatedAt?: Timestamp | null;
}

function toMs(ts?: Timestamp | null): number {
  if (!ts) return 0;
  try {
    return ts.toMillis();
  } catch {
    return 0;
  }
}

export async function ensureUserProfile(authUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<UserProfile> {
  const path = `users/${authUser.uid}`;
  const ref = doc(db, 'users', authUser.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const isBootAdmin = authUser.email === ADMIN_BOOTSTRAP_EMAIL;
    const newProfile = {
      uid: authUser.uid,
      email: (authUser.email || '').slice(0, 160),
      displayName: (authUser.displayName || authUser.email?.split('@')[0] || 'Traveler').slice(0, 120),
      photoURL: (authUser.photoURL || '').slice(0, 500),
      phone: '',
      role: (isBootAdmin ? 'admin' : 'user') as 'user' | 'admin',
      poin: 1866,
      saldo: 900000,
      activePlanId: 'free' as PlanId,
      totalOrders: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    const created = await getDoc(ref);
    return created.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserWalletAfterCheckout(
  uid: string,
  patch: {
    poin: number;
    saldo: number;
    activePlanId: PlanId;
    totalOrders: number;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      poin: Math.max(0, Math.round(patch.poin)),
      saldo: Math.max(0, Math.round(patch.saldo)),
      activePlanId: patch.activePlanId,
      totalOrders: Math.max(0, Math.round(patch.totalOrders)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserContact(
  uid: string,
  displayName: string,
  phone: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 120) || 'Traveler',
      phone: phone.trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createOrder(
  payload: Omit<OrderRecord, 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `orders/${payload.id}`;
  try {
    await setDoc(doc(db, 'orders', payload.id), {
      id: payload.id,
      bookingCode: payload.bookingCode.slice(0, 40),
      ownerId: payload.ownerId,
      userEmail: payload.userEmail.slice(0, 160),
      customerName: payload.customerName.trim().slice(0, 120),
      customerPhone: payload.customerPhone.trim().slice(0, 40),
      itemType: payload.itemType,
      itemId: payload.itemId.slice(0, 128),
      itemTitle: payload.itemTitle.slice(0, 180),
      itemAddress: (payload.itemAddress || '').slice(0, 300),
      itemPhone: (payload.itemPhone || '').slice(0, 80),
      visitDate: payload.visitDate.slice(0, 40),
      qty: Math.min(50, Math.max(1, Math.round(payload.qty))),
      unitPrice: Math.max(0, Math.round(payload.unitPrice)),
      discount: Math.max(0, Math.round(payload.discount)),
      voucherCode: (payload.voucherCode || '').slice(0, 40),
      totalAmount: Math.max(0, Math.round(payload.totalAmount)),
      paymentMethod: payload.paymentMethod,
      status: 'pending',
      notes: (payload.notes || '').slice(0, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function confirmOrderPayment(
  orderId: string,
  paymentMethod: PaymentMethod
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'paid',
      paymentMethod,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelOrderByOwner(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: OrderStatus,
  notes?: string
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof notes === 'string') {
      patch.notes = notes.slice(0, 300);
    }
    await updateDoc(doc(db, 'orders', orderId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as OrderRecord)
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrdersAdmin(maxRows = 200): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as OrderRecord)
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllUsersAdmin(maxRows = 200): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as UserProfile)
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminSetUserRole(
  uid: string,
  role: 'user' | 'admin'
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCatalogOverrides(): Promise<CatalogOverrideRecord[]> {
  const path = 'catalog_overrides';
  try {
    const q = query(collection(db, 'catalog_overrides'), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CatalogOverrideRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCatalogOverride(
  item: Omit<CatalogOverrideRecord, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `catalog_overrides/${safeId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'catalog_overrides', safeId), {
        id: safeId,
        name: item.name.trim().slice(0, 180),
        cat: item.cat,
        area: item.area.trim().slice(0, 80),
        addr: item.addr.trim().slice(0, 320),
        phone: (item.phone || '').trim().slice(0, 80),
        price: Math.max(0, Math.round(item.price)),
        desc: (item.desc || '').trim().slice(0, 600),
        active: Boolean(item.active),
        updatedBy: (item.updatedBy || '').slice(0, 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'catalog_overrides', safeId), {
        name: item.name.trim().slice(0, 180),
        cat: item.cat,
        area: item.area.trim().slice(0, 80),
        addr: item.addr.trim().slice(0, 320),
        phone: (item.phone || '').trim().slice(0, 80),
        price: Math.max(0, Math.round(item.price)),
        desc: (item.desc || '').trim().slice(0, 600),
        active: Boolean(item.active),
        updatedBy: (item.updatedBy || '').slice(0, 160),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCatalogOverride(itemId: string): Promise<void> {
  const path = `catalog_overrides/${itemId}`;
  try {
    await deleteDoc(doc(db, 'catalog_overrides', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchVouchers(): Promise<VoucherRecord[]> {
  const path = 'vouchers';
  try {
    const q = query(collection(db, 'vouchers'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as VoucherRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertVoucher(
  voucher: Omit<VoucherRecord, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const safeId = voucher.code.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40);
  const path = `vouchers/${safeId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'vouchers', safeId), {
        code: safeId,
        title: voucher.title.trim().slice(0, 140),
        desc: voucher.desc.trim().slice(0, 240),
        discountType: voucher.discountType,
        discountValue: Math.max(0, Math.round(voucher.discountValue)),
        minSpend: Math.max(0, Math.round(voucher.minSpend)),
        active: Boolean(voucher.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'vouchers', safeId), {
        title: voucher.title.trim().slice(0, 140),
        desc: voucher.desc.trim().slice(0, 240),
        discountType: voucher.discountType,
        discountValue: Math.max(0, Math.round(voucher.discountValue)),
        minSpend: Math.max(0, Math.round(voucher.minSpend)),
        active: Boolean(voucher.active),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteVoucher(code: string): Promise<void> {
  const path = `vouchers/${code}`;
  try {
    await deleteDoc(doc(db, 'vouchers', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultVouchers(): Promise<void> {
  const defaults: Omit<VoucherRecord, 'createdAt' | 'updatedAt'>[] = [
    {
      code: 'SURO-DEST50',
      title: 'Promo 3 Destinasi Unggulan',
      desc: 'Diskon 50% (maks. Rp 50.000) untuk tiket wisata Surabaya.',
      discountType: 'percent',
      discountValue: 50,
      minSpend: 20000,
      active: true,
    },
    {
      code: 'BUS-SURO50',
      title: 'Promo Spesial Suroboyo Bus',
      desc: 'Potongan langsung Rp 10.000 untuk tiket & perjalanan kota.',
      discountType: 'flat',
      discountValue: 10000,
      minSpend: 15000,
      active: true,
    },
    {
      code: 'KULINER-SBY',
      title: 'Paket Kuliner Khas Surabaya',
      desc: 'Potongan Rp 15.000 reservasi restoran, kafe, atau bar.',
      discountType: 'flat',
      discountValue: 15000,
      minSpend: 35000,
      active: true,
    },
  ];
  for (const v of defaults) {
    const existingSnap = await getDoc(doc(db, 'vouchers', v.code));
    if (!existingSnap.exists()) {
      await upsertVoucher(v, true);
    }
  }
}

export async function recordUsageLog(
  actor: { uid: string; email: string | null } | null,
  action: string,
  detail: string,
  routePath = '/'
): Promise<void> {
  if (!actor || !actor.email) return;
  const id = generateDocId('log');
  const path = `usage_logs/${id}`;
  try {
    await setDoc(doc(db, 'usage_logs', id), {
      id,
      actorUid: actor.uid,
      actorEmail: actor.email.slice(0, 160),
      action: action.slice(0, 80),
      detail: detail.slice(0, 300),
      path: routePath.slice(0, 120),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-blocking audit logging
    console.warn('Usage log skipped:', path, err);
  }
}

export async function fetchUsageLogsAdmin(maxRows = 150): Promise<UsageLogRecord[]> {
  const path = 'usage_logs';
  try {
    const q = query(collection(db, 'usage_logs'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as UsageLogRecord)
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAppSettings(): Promise<AppSettingsRecord | null> {
  const path = 'settings/app';
  try {
    const snap = await getDoc(doc(db, 'settings', 'app'));
    return snap.exists() ? (snap.data() as AppSettingsRecord) : null;
  } catch {
    return null;
  }
}

export async function saveAppSettings(
  settings: Omit<AppSettingsRecord, 'updatedAt'>
): Promise<void> {
  const path = 'settings/app';
  try {
    await setDoc(doc(db, 'settings', 'app'), {
      promoBannerText: settings.promoBannerText.slice(0, 240),
      promoBannerActive: Boolean(settings.promoBannerActive),
      supportWhatsapp: settings.supportWhatsapp.slice(0, 40),
      supportEmail: settings.supportEmail.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminKpiCounts(): Promise<{
  totalUsers: number;
  totalOrders: number;
  totalOverrides: number;
  totalLogs: number;
}> {
  try {
    const [u, o, c, l] = await Promise.all([
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'orders')),
      getCountFromServer(collection(db, 'catalog_overrides')),
      getCountFromServer(collection(db, 'usage_logs')),
    ]);
    return {
      totalUsers: u.data().count,
      totalOrders: o.data().count,
      totalOverrides: c.data().count,
      totalLogs: l.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'admin_kpi_counts');
  }
}

export function formatFirestoreTimestamp(ts?: Timestamp | null): string {
  if (!ts) return '-';
  try {
    return ts.toDate().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}
