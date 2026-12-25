export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'personalize'
  | 'home'
  | 'detail'
  | 'itinerary'
  | 'budget'
  | 'wardrobe'
  | 'umkm'
  | 'umkm-detail'
  | 'profile';

export type MainTabId = 'home' | 'itinerary' | 'budget' | 'wardrobe' | 'profile';

export type InterestCategory = 'sejarah' | 'kuliner' | 'alam' | 'belanja' | 'budaya';

export type ExpenseCategory =
  | 'transportasi'
  | 'makan'
  | 'tiket'
  | 'belanja'
  | 'penginapan';

export type PartnerCategory =
  | 'semua'
  | 'kuliner'
  | 'oleh-oleh'
  | 'transportasi'
  | 'penginapan';

export type WeatherCondition = 'cerah' | 'sore' | 'berangin' | 'malam';

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Destination {
  id: string;
  name: string;
  shortName: string;
  category: InterestCategory;
  categoryLabel: string;
  district: string;
  address: string;
  description: string;
  openHours: string;
  ticketPrice: number;
  ticketLabel: string;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  travelTimeMin: number;
  weatherFit: WeatherCondition;
  recommendedOutfitId: string;
  imageUrl?: string;
  palette: [string, string];
  mapPos: { x: number; y: number };
  highlights: string[];
  reviews: ReviewItem[];
}

export interface LocalEvent {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  category: string;
  priceLabel: string;
  destinationId: string;
}

export interface ItineraryItem {
  id: string;
  time: string;
  destinationId?: string;
  title: string;
  area: string;
  category: InterestCategory | 'transport';
  estimatedCost: number;
  distanceKm: number;
  notes: string;
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  theme: string;
  items: ItineraryItem[];
}

export interface SavedItinerary {
  id: string;
  title: string;
  startDate: string;
  durationDays: number;
  targetBudget: number;
  transportMode: string;
  interests: InterestCategory[];
  days: ItineraryDay[];
  createdAt: string;
}

export interface BudgetTransaction {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  notes?: string;
}

export interface OutfitItem {
  id: string;
  name: string;
  styleTag: string;
  weatherFit: WeatherCondition;
  destinationFit: string;
  summary: string;
  pieces: string[];
  tip: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  silhouette: 'casual' | 'streetwear' | 'heritage' | 'breezy';
}

export interface WardrobeCapture {
  id: string;
  outfitId: string;
  outfitName: string;
  destinationName: string;
  weatherLabel: string;
  savedAt: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  silhouette: 'casual' | 'streetwear' | 'heritage' | 'breezy';
}

export interface PartnerVoucher {
  id: string;
  title: string;
  discountLabel: string;
  code: string;
  minSpend: string;
  validUntil: string;
  terms: string;
}

export interface LocalPartner {
  id: string;
  name: string;
  category: Exclude<PartnerCategory, 'semua'>;
  categoryLabel: string;
  area: string;
  address: string;
  openHours: string;
  rating: number;
  reviewCount: number;
  priceRange: string;
  description: string;
  featuredItems: string[];
  imageUrl?: string;
  palette: [string, string];
  vouchers: PartnerVoucher[];
}

export interface TripHistoryEntry {
  id: string;
  title: string;
  dateRange: string;
  spotsCount: number;
  totalSpent: number;
  highlight: string;
}

export interface UserProfile {
  name: string;
  email: string;
  status: string;
  cityOrigin: string;
  isLoggedIn: boolean;
  interests: InterestCategory[];
  dailyBudget: number;
  visitDuration: number;
  notificationsEnabled: boolean;
  arCameraEnabled: boolean;
}

export interface AppState {
  profile: UserProfile;
  activeItinerary: SavedItinerary;
  savedItineraries: SavedItinerary[];
  totalBudget: number;
  transactions: BudgetTransaction[];
  wardrobeCollection: WardrobeCapture[];
  claimedVoucherIds: string[];
  favoriteDestinationIds: string[];
  tripHistory: TripHistoryEntry[];
}

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
}
