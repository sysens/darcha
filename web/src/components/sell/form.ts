import { AMENITIES, type Amenity, type Currency, type Deal, type InterestedPerson, type Listing, type PropertyType } from '../../../../shared/types.ts';

/** Formadagi holat: raqamlar ham matn, bo'sh satr — to'ldirilmagan. */
export interface Form {
  deal: Deal; type: PropertyType; regionId: string; districtId: string; address: string; lat: number | null; lng: number | null;
  area: string; rooms: string; floor: string; floors: string; condition: string; amenities: Amenity[];
  price: string; currency: Currency; mortgage: boolean; byOwner: boolean; title: string; description: string;
  contactPhone?: string; // +998 siz 9 raqam; undefined — tahrirda hali noma'lum, API'ga yuborilmaydi
}

type Fact = 'rooms' | 'floor' | 'floors' | 'condition';
const FACTS: Record<PropertyType, Fact[]> = {
  apartment: ['rooms', 'floor', 'floors', 'condition'], commercial: ['rooms', 'floor', 'floors', 'condition'], house: ['rooms', 'floors', 'condition'], land: [],
};
export const has = (type: PropertyType, fact: Fact) => FACTS[type].includes(fact);
const ON_LAND: Amenity[] = ['internet', 'security', 'garden', 'gas'];
export const amenitiesOf = (type: PropertyType) => AMENITIES.filter((a) => type !== 'land' || ON_LAND.includes(a));

export const blank = (me: { phone: string; role: string }): Form => ({
  deal: 'sale', type: 'apartment', regionId: '', districtId: '', address: '', lat: null, lng: null, area: '', rooms: '', floor: '', floors: '', condition: '',
  amenities: [], price: '', currency: 'usd', mortgage: false, byOwner: me.role !== 'agent', title: '', description: '', contactPhone: phoneDigits(me.phone),
});

const str = (v: number | string | null) => (v == null ? '' : String(v));
export const fromListing = (l: Listing): Form => ({
  deal: l.deal, type: l.type, regionId: str(l.regionId), districtId: str(l.districtId), address: str(l.address), lat: l.lat, lng: l.lng,
  area: str(l.area), rooms: str(l.rooms), floor: str(l.floor), floors: str(l.floors), condition: str(l.condition), amenities: l.amenities,
  price: str(l.price), currency: l.currency, mortgage: l.mortgage, byOwner: l.byOwner, title: l.title, description: l.description,
});

const n = (s: string) => (s.trim() ? Number(s.replace(',', '.')) : null);
/** Forma → ListingInput. Turga tegishli bo'lmagan maydonlar tozalanadi (yer uchun xona va qavat yo'q). */
export const toInput = (f: Form, photos: string[]) => ({
  deal: f.deal, type: f.type, title: f.title.trim(), description: f.description.trim(), price: n(f.price), currency: f.currency, area: n(f.area),
  rooms: has(f.type, 'rooms') ? n(f.rooms) : null, floor: has(f.type, 'floor') ? n(f.floor) : null, floors: has(f.type, 'floors') ? n(f.floors) : null,
  condition: (has(f.type, 'condition') && f.condition) || null, amenities: f.amenities.filter((a) => amenitiesOf(f.type).includes(a)),
  mortgage: f.deal === 'sale' && f.mortgage, byOwner: f.byOwner, regionId: n(f.regionId), districtId: n(f.districtId), address: f.address.trim() || null,
  lat: f.lat, lng: f.lng, photos, contactPhone: f.contactPhone === undefined ? undefined : f.contactPhone ? `+998${f.contactPhone}` : null,
});

export function move<T>(list: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]!);
  return next;
}

/** "+998 (90) 123-45-67", "998901234567", "90 1234567" → "901234567". Chala raqam ham mumkin; boshqa davlat kodi — eski qiymat qoladi. */
export function phoneDigits(raw: string, prev = ''): string {
  const plus = raw.lastIndexOf('+'); // maydonda "+998 " turibdi, qo'yilgan raqam undan keyin o'z "+" i bilan keladi
  let d = raw.slice(Math.max(plus, 0)).replace(/\D/g, '');
  if (plus >= 0) {
    if (!d.startsWith('998')) return prev;
    d = d.slice(3);
  }
  d = d.replace(/^0+/, ''); // "00998 90 …"
  return (d.length > 9 && d.startsWith('998') ? d.slice(3) : d).slice(0, 9);
}
export const phoneMask = (d: string) => `+998 ${d.replace(/^(\d{2})(\d{0,3})(\d{0,2})(\d{0,2})$/, (_, ...g: string[]) => g.slice(0, 4).filter(Boolean).join(' '))}`;

/** "120,000.50" → "120000": tiyin tashlanadi, ajratkichlar olinadi. */
export const priceDigits = (raw: string) => raw.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, '').replace(/^0+/, '').slice(0, 13);

/** Niqob qayta chizilgach kursor joyi: o'ngida avvalgidek `after` ta raqam qoladi. */
export function caretAt(text: string, after: number): number {
  let i = text.length;
  while (after > 0 && i > 0) if (/\d/.test(text[--i]!)) after--;
  while (i > 0 && /\D/.test(text[i - 1]!)) i--; // ajratkich oldida turadi, aks holda Backspace bo'shliqda qotib qoladi
  return i;
}

export interface Interested { listing: InterestedPerson['listing']; people: (InterestedPerson['person'] & { kinds: InterestedPerson['kind'][]; at: string })[] }
/** API har bir harakatni alohida beradi (yangisi birinchi); bu yerda e'lon → odam → harakatlari. */
export function groupInterested(rows: InterestedPerson[]): Interested[] {
  const groups = new Map<number, Interested>();
  for (const { listing, person, kind, at } of rows) {
    const g = groups.get(listing.id) ?? { listing, people: [] };
    groups.set(listing.id, g);
    const known = g.people.find((p) => p.id === person.id);
    if (known) known.kinds.push(kind); else g.people.push({ ...person, kinds: [kind], at });
  }
  return [...groups.values()];
}
