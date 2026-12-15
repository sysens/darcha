import type { Deal, PropertyType } from '@shared';
import { ruIn } from '@/components/search/logic';
import { num } from '@/lib/format';
import { common } from './common';
import { dict } from './index';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
type What = { deal?: Deal; type?: PropertyType; place?: string };

const uz = {
  deal: { sale: 'sotiladigan', rent: 'ijaraga beriladigan', daily: 'kunlik ijaraga beriladigan' },
  type: { any: 'uy-joylar', apartment: 'kvartiralar', house: 'hovlilar', land: 'yer uchastkalari', commercial: 'tijorat binolari' },
};
const ru = {
  deal: { sale: 'на продажу', rent: 'в аренду', daily: 'посуточно' },
  type: { any: 'Недвижимость', apartment: 'Квартиры', house: 'Дома', land: 'Участки', commercial: 'Коммерческая недвижимость' },
};
const en = {
  deal: { sale: 'for sale', rent: 'for rent', daily: 'for daily rent' },
  type: { any: 'Homes', apartment: 'Apartments', house: 'Houses', land: 'Land', commercial: 'Commercial property' },
};
const enIn = (p: string) => (p.startsWith('Republic') ? `the ${p}` : p);

export const search = dict({
  uz: {
    /** Sahifa sarlavhasi: "Chilonzor tumanida sotiladigan kvartiralar" */
    heading: ({ deal, type, place }: What) => {
      const what = uz.type[type ?? 'any'];
      return cap(deal ? `${place ? `${place}da ` : ''}${uz.deal[deal]} ${what}` : `${place ?? "O'zbekiston"}dagi ${what}`);
    },
    count: (n: number) => `${num(n)} ta e'lon`, updating: 'Yangilanmoqda', results: "Topilgan e'lonlar",
    deal: 'Bitim turi', anyDeal: 'Sotuv va ijara', type: 'Uy turi', anyType: 'Istalgan uy', price: 'Narx', rooms: 'Xonalar', place: 'Hudud', area: 'Maydon',
    region: 'Viloyat yoki shahar', anyRegion: "O'zbekiston bo'ylab", district: 'Tuman', anyDistrict: 'Hamma tumanlar', pickRegion: 'Avval viloyatni tanlang',
    from: 'Eng kami', to: "Ko'pi bilan", currency: 'Valyuta', usd: 'Dollar', uzs: "So'm",
    condition: "Ta'mir holati", anyCondition: 'Farqi yo\'q', days: "Qachon qo'yilgan", anyDays: 'Istalgan vaqt', lastDays: (n: number) => (n === 1 ? 'Oxirgi bir kunda' : `Oxirgi ${n} kunda`),
    owner: 'Faqat egasidan', words: "Kalit so'z", wordsHint: "Masalan: metro, yangi bino, tinch ko'cha",
    filters: 'Filtrlar', filtersOn: (n: number) => `Filtrlar, ${n} tasi yoqilgan`, sort: 'Tartib', show: (n: number) => `${num(n)} ta e'lonni ko'rish`, showAny: "Natijani ko'rish", showNone: "Mos e'lon yo'q",
    chip: {
      list: 'Yoqilgan filtrlar', remove: (f: string) => `${f}: filtrni olib tashlash`, clear: 'Hammasini tozalash',
      upTo: (v: string) => `ko'pi bilan ${v}`, over: (v: string) => `kamida ${v}`, range: (a: string, b: string) => `${a} – ${b}`,
      rooms: (list: string) => `${list} xona`, vip: 'VIP', seller: 'Bitta sotuvchi', bbox: 'Xaritadagi joy',
    },
    view: { label: "Ko'rinish", grid: 'Katak', list: "Ro'yxat", map: 'Xarita' },
    save: {
      open: 'Qidiruvni saqlash', name: 'Nomi', nameHint: 'Kabinetda shu nom bilan turadi', notify: "Mos yangi e'lon chiqsa, menga xabar berilsin",
      done: "Qidiruv saqlandi. U kabinetingizda turadi",
    },
    empty: {
      title: "Bunday e'lon hozircha yo'q", hint: "Shartlardan birini yumshatib ko'ring yoki qidiruvni saqlang, mos uy chiqsa xabar beramiz.",
      drop: (f: string, n: number) => `«${f}» sharti bo'lmasa, ${num(n)} ta e'lon topiladi.`, dropButton: (f: string) => `«${f}» shartini olib tashlash`,
      past: "Bu sahifada e'lon qolmagan", pastHint: "E'lonlar kamaygan. Ro'yxat boshidan boshlang.", first: 'Birinchi sahifa',
    },
    map: {
      title: "E'lonlar xaritasi", zoomIn: 'Yaqinlashtirish', zoomOut: 'Uzoqlashtirish', attribution: "Xarita manbasini ko'rsatish",
      wheel: 'Kattalashtirish uchun Ctrl tugmasini bosib aylantiring', wheelMac: 'Kattalashtirish uchun ⌘ tugmasini bosib aylantiring', touch: 'Xaritani ikki barmoq bilan suring',
      marker: 'Uy joyi', drag: "Uy joyi. Sichqoncha yoki strelka tugmalari bilan suring",
      offline: 'Xarita yuklanmadi', offlineHint: "Internet aloqasini tekshiring. E'lonlar ro'yxati xaritasiz ham ishlaydi.",
      unsupported: "Bu brauzer xaritani ko'rsata olmaydi", unsupportedHint: "Brauzerni yangilang yoki ro'yxat ko'rinishidan foydalaning.",
      auto: 'Xarita surilganda yangilansin', here: 'Shu joydan qidirish', cluster: (n: number) => `${n} ta e'lon, yaqinlashtirish`, peek: "Tanlangan e'lonlar", loading: 'Xarita yuklanmoqda',
    },
    homes: {
      lead: (n: number) => (n ? `Hozir ${num(n)} ta tekshirilgan e'lon bor. Yangilari ro'yxat boshida turadi.` : "Hozircha bu yerda e'lon yo'q. Yaqin joylarni ko'ring yoki birinchi bo'lib e'lon bering."),
      all: (n: number) => `Hammasini ko'rish: ${num(n)} ta`, map: "Xaritada ko'rish",
      kinds: 'Bitim va uy turi', regions: 'Viloyatlar va shaharlar', districts: (place: string) => `${place}: tuman va shaharlar`, nearby: 'Yaqin joylar',
      description: (heading: string, n: number) => `${heading}: ${num(n)} ta e'lon surat, narx va xaritadagi joyi bilan. Darcha — O'zbekiston uy-joy e'lonlari.`,
    },
  },
  ru: {
    heading: ({ deal, type, place }: What) => `${ru.type[type ?? 'any']}${deal ? ` ${ru.deal[deal]}` : ''} в ${place ? ruIn(place) : 'Узбекистане'}`,
    count: (n: number) => `${num(n)} ${common.ru.homes(n)}`, updating: 'Обновляем', results: 'Найденные объявления',
    deal: 'Вид сделки', anyDeal: 'Продажа и аренда', type: 'Тип жилья', anyType: 'Любое жильё', price: 'Цена', rooms: 'Комнаты', place: 'Место', area: 'Площадь',
    region: 'Область или город', anyRegion: 'Весь Узбекистан', district: 'Район', anyDistrict: 'Все районы', pickRegion: 'Сначала выберите область',
    from: 'От', to: 'До', currency: 'Валюта', usd: 'Доллары', uzs: 'Сумы',
    condition: 'Состояние ремонта', anyCondition: 'Не важно', days: 'Когда размещено', anyDays: 'За всё время', lastDays: (n: number) => (n === 1 ? 'За последние сутки' : `За последние ${n} ${n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'дня' : 'дней'}`),
    owner: 'Только от владельца', words: 'Ключевое слово', wordsHint: 'Например: метро, новый дом, первая линия',
    filters: 'Фильтры', filtersOn: (n: number) => `Фильтры, включено: ${n}`, sort: 'Порядок', show: (n: number) => `Показать ${num(n)} ${common.ru.homes(n)}`, showAny: 'Показать результат', showNone: 'Ничего не подходит',
    chip: {
      list: 'Включённые фильтры', remove: (f: string) => `${f}: убрать фильтр`, clear: 'Сбросить всё',
      upTo: (v: string) => `до ${v}`, over: (v: string) => `от ${v}`, range: (a: string, b: string) => `${a} – ${b}`,
      rooms: (list: string) => `Комнат: ${list}`, vip: 'VIP', seller: 'Один продавец', bbox: 'Область на карте',
    },
    view: { label: 'Вид', grid: 'Плитка', list: 'Список', map: 'Карта' },
    save: {
      open: 'Сохранить поиск', name: 'Название', nameHint: 'Под этим названием поиск появится в кабинете', notify: 'Сообщать о новых подходящих объявлениях',
      done: 'Поиск сохранён. Он ждёт вас в кабинете',
    },
    empty: {
      title: 'Таких объявлений пока нет', hint: 'Смягчите одно из условий или сохраните поиск: мы сообщим, когда появится подходящее жильё.',
      drop: (f: string, n: number) => `Без условия «${f}» найдётся ${num(n)} ${common.ru.homes(n)}.`, dropButton: (f: string) => `Убрать «${f}»`,
      past: 'На этой странице объявлений уже нет', pastHint: 'Объявлений стало меньше. Начните список сначала.', first: 'Первая страница',
    },
    map: {
      title: 'Карта объявлений', zoomIn: 'Приблизить', zoomOut: 'Отдалить', attribution: 'Показать источник карты',
      wheel: 'Чтобы изменить масштаб, прокручивайте с Ctrl', wheelMac: 'Чтобы изменить масштаб, прокручивайте с ⌘', touch: 'Двигайте карту двумя пальцами',
      marker: 'Расположение дома', drag: 'Расположение дома. Перетащите мышью или стрелками',
      offline: 'Карта не загрузилась', offlineHint: 'Проверьте интернет. Список объявлений работает и без карты.',
      unsupported: 'Этот браузер не умеет показывать карту', unsupportedHint: 'Обновите браузер или откройте объявления списком.',
      auto: 'Обновлять при движении карты', here: 'Искать здесь', cluster: (n: number) => `Объявлений: ${n}. Приблизить`, peek: 'Выбранные объявления', loading: 'Карта загружается',
    },
    homes: {
      lead: (n: number) => (n ? `Сейчас здесь ${num(n)} ${common.ru.homes(n)}, все прошли проверку. Новые стоят первыми.` : 'Пока здесь нет объявлений. Посмотрите соседние места или разместите первое.'),
      all: (n: number) => `Смотреть все: ${num(n)}`, map: 'Смотреть на карте',
      kinds: 'Сделка и тип жилья', regions: 'Области и города', districts: (place: string) => `${place}: районы и города`, nearby: 'Рядом',
      description: (heading: string, n: number) => `${heading}: ${num(n)} ${common.ru.homes(n)} с фото, ценой и точкой на карте. Darcha — объявления о недвижимости в Узбекистане.`,
    },
  },
  en: {
    heading: ({ deal, type, place }: What) => `${en.type[type ?? 'any']}${deal ? ` ${en.deal[deal]}` : ''} in ${place ? enIn(place) : 'Uzbekistan'}`,
    count: (n: number) => `${num(n)} ${common.en.homes(n)}`, updating: 'Updating', results: 'Listings found',
    deal: 'Deal', anyDeal: 'Sale and rent', type: 'Type of home', anyType: 'Any home', price: 'Price', rooms: 'Rooms', place: 'Location', area: 'Area',
    region: 'Region or city', anyRegion: 'All of Uzbekistan', district: 'District', anyDistrict: 'All districts', pickRegion: 'Choose a region first',
    from: 'Minimum', to: 'Maximum', currency: 'Currency', usd: 'US dollars', uzs: 'UZS',
    condition: 'Condition', anyCondition: 'Any condition', days: 'Listed', anyDays: 'At any time', lastDays: (n: number) => (n === 1 ? 'In the last day' : `In the last ${n} days`),
    owner: 'By owner only', words: 'Keyword', wordsHint: 'For example: metro, new building, quiet street',
    filters: 'Filters', filtersOn: (n: number) => `Filters, ${n} on`, sort: 'Sort by', show: (n: number) => `Show ${num(n)} ${common.en.homes(n)}`, showAny: 'Show results', showNone: 'Nothing matches',
    chip: {
      list: 'Active filters', remove: (f: string) => `${f}: remove filter`, clear: 'Clear all',
      upTo: (v: string) => `up to ${v}`, over: (v: string) => `from ${v}`, range: (a: string, b: string) => `${a} – ${b}`,
      rooms: (list: string) => `${list} rooms`, vip: 'VIP', seller: 'One seller', bbox: 'Area on the map',
    },
    view: { label: 'View', grid: 'Grid', list: 'List', map: 'Map' },
    save: {
      open: 'Save search', name: 'Name', nameHint: 'You will see this name in your account', notify: 'Tell me when a new match is listed',
      done: 'Search saved. You can find it in your account',
    },
    empty: {
      title: 'No such listings yet', hint: 'Relax one of the conditions, or save the search and we will tell you when a match appears.',
      drop: (f: string, n: number) => `Without “${f}” there ${n === 1 ? 'is' : 'are'} ${num(n)} ${common.en.homes(n)}.`, dropButton: (f: string) => `Remove “${f}”`,
      past: 'This page has run out of listings', pastHint: 'There are fewer listings now. Start from the top of the list.', first: 'First page',
    },
    map: {
      title: 'Map of listings', zoomIn: 'Zoom in', zoomOut: 'Zoom out', attribution: 'Show map source',
      wheel: 'Hold Ctrl and scroll to zoom the map', wheelMac: 'Hold ⌘ and scroll to zoom the map', touch: 'Use two fingers to move the map',
      marker: 'Where the home is', drag: 'Where the home is. Drag it, or use the arrow keys',
      offline: 'The map did not load', offlineHint: 'Check your internet. The list of homes works without the map.',
      unsupported: 'This browser cannot show the map', unsupportedHint: 'Update the browser or use the list view.',
      auto: 'Update as I move the map', here: 'Search this area', cluster: (n: number) => `${n} listings, zoom in`, peek: 'Selected listings', loading: 'Loading the map',
    },
    homes: {
      lead: (n: number) => (n ? `${num(n)} checked ${common.en.homes(n)} here right now. The newest come first.` : 'There is nothing listed here yet. Look at places nearby, or be the first to list a home.'),
      all: (n: number) => `See all ${num(n)}`, map: 'See on the map',
      kinds: 'Deal and type of home', regions: 'Regions and cities', districts: (place: string) => `${place}: districts and cities`, nearby: 'Nearby',
      description: (heading: string, n: number) => `${heading}: ${num(n)} ${common.en.homes(n)} with photos, prices and a place on the map. Darcha lists homes across Uzbekistan.`,
    },
  },
});
