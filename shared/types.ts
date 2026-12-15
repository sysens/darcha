// API va web o'rtasidagi yagona shartnoma. Faqat tiplar va konstantalar — ish vaqti mantig'i yo'q.

export const LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export type L10n = Record<Locale, string>;

export const DEALS = ['sale', 'rent', 'daily'] as const;
export type Deal = (typeof DEALS)[number];

export const PROPERTY_TYPES = ['apartment', 'house', 'land', 'commercial'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const CONDITIONS = ['needs', 'none', 'cosmetic', 'euro', 'designer', 'capital'] as const;
export type Condition = (typeof CONDITIONS)[number];

export const SORTS = ['new', 'cheap', 'expensive', 'area'] as const;
export type Sort = (typeof SORTS)[number];

export const CURRENCIES = ['uzs', 'usd'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const LISTING_STATUSES = ['draft', 'pending', 'active', 'rejected', 'archived'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const PROMOS = ['vip', 'top', 'bump'] as const;
export type Promo = (typeof PROMOS)[number];

export const REPORT_REASONS = ['fake', 'sold', 'price', 'photos', 'duplicate', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const AMENITIES = [
  'furniture', 'appliances', 'conditioner', 'internet', 'parking', 'elevator',
  'balcony', 'security', 'playground', 'garage', 'garden', 'gas',
] as const;
export type Amenity = (typeof AMENITIES)[number];

export const ARTICLE_CATEGORIES = ['market', 'mortgage', 'documents', 'advice', 'newbuilds'] as const;
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export const LEAD_KINDS = ['mortgage', 'consultation', 'partnership', 'support'] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];
export const LEAD_INTENTS = ['buy', 'sell', 'rent', 'lease'] as const;
export type LeadIntent = (typeof LEAD_INTENTS)[number];
export const LEAD_STATUSES = ['new', 'in_progress', 'done', 'cancelled'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Role = 'user' | 'agent' | 'admin';

/** Vaqtlar JSON'da ISO satr. Pul — butun son (so'm yoki dollar, tiyinsiz). */
export type Iso = string;

export interface District { id: number; regionId: number; slug: string; name: L10n; lat: number; lng: number }
export interface Region { id: number; slug: string; name: L10n; lat: number; lng: number; districts: District[] }

/** Surat yo'li. Kichik nusxasi: `.webp` → `_s.webp` (640px). */
export type PhotoUrl = string;

export interface SellerBrief {
  id: number;
  name: string;
  avatar: PhotoUrl | null;
  role: Role;
  verified: boolean;
  rating: number | null;
  reviewCount: number;
}

export interface ListingCard {
  id: number;
  deal: Deal;
  type: PropertyType;
  title: string;
  price: number;
  currency: Currency;
  area: number | null; // m² (yer uchun ham)
  rooms: number | null;
  floor: number | null;
  floors: number | null;
  regionId: number;
  districtId: number | null;
  lat: number | null;
  lng: number | null;
  photos: PhotoUrl[];
  vip: boolean;
  top: boolean;
  mortgage: boolean;
  byOwner: boolean;
  favorite: boolean;
  status: ListingStatus;
  publishedAt: Iso | null;
}

export interface Listing extends ListingCard {
  description: string;
  address: string | null;
  condition: Condition | null;
  amenities: Amenity[];
  rejectReason: string | null;
  views: number;
  expiresAt: Iso | null;
  vipUntil: Iso | null;
  topUntil: Iso | null;
  createdAt: Iso;
  updatedAt: Iso;
  seller: SellerBrief;
}

/** GET /api/listings so'rov parametrlari (web URL'i bilan bir xil nomlar). */
export interface ListingQuery {
  q?: string;
  deal?: Deal;
  type?: PropertyType;
  region?: number;
  district?: number;
  rooms?: number[]; // 5 = 5 va undan ko'p; URL'da "1,2,3"
  priceFrom?: number;
  priceTo?: number;
  currency?: Currency; // priceFrom/priceTo qaysi valyutada (standart usd)
  areaFrom?: number;
  areaTo?: number;
  condition?: Condition;
  owner?: boolean; // faqat egasidan; URL'da "1"
  mortgage?: boolean;
  days?: number; // oxirgi N kun
  seller?: number;
  vip?: boolean;
  bbox?: [number, number, number, number]; // g'arb, janub, sharq, shimol
  sort?: Sort;
  page?: number; // 1 dan
  limit?: number; // 1..60, standart 24
}

export interface Page<T> { items: T[]; total: number; page: number; limit: number }

export interface MapPoint { id: number; lat: number; lng: number; price: number; currency: Currency; vip: boolean }

/** GET /api/facade — bosh sahifa derazalari. */
export interface FacadeWindow {
  id: number; title: string; price: number; currency: Currency;
  rooms: number | null; area: number | null; floor: number | null; photo: PhotoUrl | null; vip: boolean;
}
export interface Facade { total: number; windows: FacadeWindow[] }

export interface Me {
  id: number;
  phone: string;
  name: string | null;
  avatar: PhotoUrl | null;
  about: string | null;
  role: Role;
  locale: Locale;
  balance: number;
  verified: boolean;
  twoFactor: boolean;
  plan: { code: string; name: L10n; listingLimit: number; vipCredits: number; expiresAt: Iso } | null;
  unreadMessages: number;
  unreadNotifications: number;
}

export interface Review { id: number; author: { id: number; name: string; avatar: PhotoUrl | null }; rating: number; body: string; createdAt: Iso }
export interface AgentProfile extends SellerBrief { about: string | null; since: Iso; activeListings: number; regionIds: number[] }

export interface SavedSearch { id: number; name: string; query: Record<string, string>; notify: boolean; newCount: number; createdAt: Iso }

export interface Conversation {
  id: number;
  peer: { id: number; name: string; avatar: PhotoUrl | null; verified: boolean };
  listing: { id: number; title: string; price: number; currency: Currency; photo: PhotoUrl | null } | null;
  lastMessage: { body: string; createdAt: Iso; mine: boolean } | null;
  unread: number;
}
export interface Message { id: number; conversationId: number; body: string; mine: boolean; createdAt: Iso; readAt: Iso | null }

export type NotificationType =
  | 'listing_approved' | 'listing_rejected' | 'listing_expiring' | 'listing_expired'
  | 'saved_search' | 'payment' | 'review' | 'lead' | 'verification';
export interface Notification { id: number; type: NotificationType; data: Record<string, unknown>; readAt: Iso | null; createdAt: Iso }

export interface SessionInfo { id: number; userAgent: string | null; ip: string | null; createdAt: Iso; lastSeenAt: Iso; current: boolean }

export interface PromoProduct { code: Promo; price: number; days: number | null }
export interface Plan { code: string; name: L10n; price: number; days: number; listingLimit: number; vipCredits: number }
export interface LedgerEntry {
  id: number; amount: number; kind: 'topup' | 'promo' | 'plan' | 'donation' | 'refund' | 'adjust'; note: string | null; createdAt: Iso;
}
export interface PaymentStart { id: number; url: string }

export interface InterestedPerson {
  listing: { id: number; title: string; photo: PhotoUrl | null };
  person: { id: number; name: string; avatar: PhotoUrl | null };
  kind: 'phone' | 'favorite' | 'message';
  at: Iso;
}

export interface AgentClient {
  id: number; name: string; phone: string; intent: LeadIntent; budget: number | null; currency: Currency;
  status: LeadStatus; note: string | null; createdAt: Iso; updatedAt: Iso;
}

export interface Lead {
  id: number; kind: LeadKind; intent: LeadIntent | null; propertyType: PropertyType | null;
  regionId: number | null; districtId: number | null; amount: number | null; currency: Currency;
  downPayment: number | null; // foiz
  name: string; phone: string; comment: string | null; status: LeadStatus; createdAt: Iso;
}

export interface ArticleCard {
  id: number; slug: string; category: ArticleCategory; title: L10n; summary: L10n; cover: PhotoUrl | null; publishedAt: Iso | null;
}
export interface Article extends ArticleCard { body: L10n } // Markdown

export interface Supporter { id: number; name: string | null; amount: number; createdAt: Iso } // name null = anonim

export interface AdminStats {
  users: number; agents: number; active: number; pending: number; openReports: number; newLeads: number; pendingVerifications: number;
  revenue30d: number; daily: { day: string; listings: number; users: number }[];
}
export interface AdminUser {
  id: number; phone: string; name: string | null; role: Role; balance: number; verified: boolean; blocked: boolean; listings: number; createdAt: Iso;
}
export interface AdminReport {
  id: number; listing: { id: number; title: string; status: ListingStatus }; reporter: { id: number; name: string | null } | null;
  reason: ReportReason; body: string | null; status: 'open' | 'resolved' | 'dismissed'; createdAt: Iso;
}
export interface Verification {
  id: number; user: { id: number; name: string | null; phone: string }; kind: 'person' | 'agency'; files: string[];
  status: 'pending' | 'approved' | 'rejected'; note: string | null; createdAt: Iso;
}

/** Har bir xato javobi. `fields` — 422 da maydon nomi → xato kodi. */
export interface ApiError { error: string; message: string; fields?: Record<string, string> }
