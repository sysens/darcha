import type { Amenity, Condition, Deal, LeadIntent, LeadKind, PropertyType, District, Region } from '../../shared/types.ts';
import type { Db, Q } from '../src/db.ts';
import { post } from '../src/lib/ledger.ts';
import { usdRate } from '../src/lib/rate.ts';
import { PANEL_FLOORS, PLOTS, TOWER_FLOORS } from './art-outdoor.ts';
import { photoUrl } from './art.ts';
import { ARTICLES } from './articles.ts';
import { rng, type Rng } from './draw.ts';
import { REGIONS } from './geo.ts';

// Hamma odam, raqam va e'lon o'ylab topilgan. Telefonlar faqat +99890000XXXX ko'rinishida.
const ADMIN = '+998900000001';
const AGENTS: { name: string; regions: number[]; about: string; plan: 'start' | 'pro' | null; verified: boolean }[] = [
  { name: "Sardor Yo'ldoshev", regions: [1], plan: 'pro', verified: true, about: "Chilonzor va Uchtepada ikkilamchi uylar bilan ishlayman. Har bir kvartirani o'zim borib ko'raman, hujjatlarini notariusga borishdan oldin tekshiramiz." },
  { name: 'Nilufar Karimova', regions: [1], plan: 'pro', verified: true, about: "Yosh oilalarga birinchi uyini topishda yordam beraman. Byudjetni birga hisoblaymiz, ortiqcha uylarni ko'rsatib vaqtingizni olmayman." },
  { name: "Jasur Toshpo'latov", regions: [1], plan: 'start', verified: true, about: "Markazdagi ijara kvartiralar. Shartnoma va qabul qilish ro'yxatini o'zim tayyorlab beraman." },
  { name: 'Malika Abdurahmonova', regions: [1], plan: 'pro', verified: true, about: "Yangi qurilgan uylar bo'yicha maslahat beraman. Quruvchi shartnomasini birga o'qib chiqamiz." },
  { name: 'Bekzod Rasulov', regions: [1], plan: 'start', verified: false, about: "Do'kon va ofis uchun joylar. Oqimni, kirish yo'lini va elektr quvvatini oldindan aniqlab beraman." },
  { name: 'Dilnoza Ergasheva', regions: [1], plan: null, verified: true, about: "Yunusobodda yashayman va shu tumanda ishlayman. Maktab, bog'cha, hovli haqida bor gapni aytaman." },
  { name: 'Otabek Nazarov', regions: [1], plan: null, verified: false, about: "Sergeli va Yangihayotdagi kvartiralar. Yaqinda ish boshladim, shuning uchun har bir mijozga ko'p vaqt ajrataman." },
  { name: 'Shahnoza Mirzayeva', regions: [2, 1], plan: 'pro', verified: true, about: 'Toshkent viloyatidagi hovlilar va yer uchastkalari. Chegara va kadastr masalasini joyida tekshiramiz.' },
  { name: 'Rustam Qodirov', regions: [12, 6], plan: 'pro', verified: true, about: "Samarqandda o'n yildan beri uy sotaman. Eski shahardagi hovlilardan yangi uylargacha bilaman." },
  { name: 'Zarina Usmonova', regions: [5, 3, 8], plan: 'pro', verified: true, about: "Farg'ona vodiysi bo'ylab uy, yer va do'konlar. Boshqa shahardan kelganlarga videoqo'ng'iroq orqali ham ko'rsataman." },
  { name: "Ulug'bek Hamidov", regions: [4, 9], plan: 'start', verified: true, about: "Buxoro va Navoiy. Mehmon uyi ochmoqchi bo'lganlarga mos hovlilarni ham topib beraman." },
  { name: 'Gulnora Saidova', regions: [10, 14], plan: 'start', verified: false, about: "Qarshi, Shahrisabz va Termizdagi uylar. Sotuvchi bilan narxni siz uchun o'zim gaplashaman." },
  { name: 'Farrux Islomov', regions: [7, 11], plan: 'start', verified: true, about: 'Urganch, Xiva va Nukus. Uzoqdan kelsangiz, bir kunda besh-olti uyni ko\'rib chiqadigan qilib reja tuzamiz.' },
  { name: 'Kamola Tursunova', regions: [13, 2, 6], plan: 'start', verified: false, about: 'Sirdaryo, Jizzax va Toshkent viloyatining janubi. Asosan oilaviy uylar va yer.' },
];
const OWNERS = ['Aziz Normatov', "Lola Jo'rayeva", 'Shuhrat Ochilov', 'Madina Xoliqova', 'Davron Sobirov', 'Feruza Qosimova', 'Ilhom Boboyev', 'Nargiza Aliyeva', "Anvar G'aniyev", 'Sevara Yusupova', 'Murod Egamberdiyev', 'Dildora Hakimova', 'Sherzod Umarov', 'Iroda Salimova', 'Javohir Eshonqulov', 'Zulfiya Rahmatova', 'Oybek Fayziyev', 'Mohira Ismoilova', 'Bobur Jalilov', 'Nodira Shodiyeva', 'Timur Ahmedov', 'Saodat Murodova', 'Elyor Xudoyberdiyev', 'Rayhona Sultonova', 'Akmal Pirmatov'];

/** Hududlar bo'yicha faol e'lonlar soni (jami 240, yarmi Toshkent shahrida) va 1 m² kvartiraning taxminiy narxi, dollarda. */
const SHARE: Record<number, [count: number, perM2: number]> = {
  1: [120, 1250], 2: [20, 640], 3: [10, 620], 4: [12, 720], 5: [14, 640], 6: [5, 520], 7: [8, 600], 8: [10, 610], 9: [6, 560], 10: [8, 540], 11: [4, 480], 12: [15, 880], 13: [3, 480], 14: [5, 540],
};
const TASHKENT: Record<string, [weight: number, perM2: number]> = {
  bektemir: [4, 830], chilonzor: [17, 1230], mirobod: [12, 1720], 'mirzo-ulugbek': [16, 1480], olmazor: [10, 1120], sergeli: [11, 880], shayxontohur: [10, 1460], uchtepa: [9, 1080], yakkasaroy: [9, 1680], yangihayot: [6, 840], yashnobod: [12, 1170], yunusobod: [17, 1390],
};
const STREETS = ["Navro'z", "Do'stlik", "Bog'ishamol", 'Istiqlol', 'Mehnat', 'Guliston', 'Anorzor', 'Bahor', 'Yangi hayot', 'Tinchlik', 'Olmazor', 'Navbahor', "Chinor", 'Oqtepa', 'Paxtakor'];

type Ctx = { R: Rng; deal: Deal; type: PropertyType; rooms: number | null; area: number; cond: Condition | null; floor: number | null; floors: number | null; place: string; tashkent: boolean; mortgage: boolean; office: boolean };
const some = (R: Rng, list: string[], n: number) => R.shuffle(list).slice(0, n).join(' ');
const sotix = (m2: number) => String(m2 / 100).replace('.', ',');

const CONDITION_UZ: Record<Condition, string[]> = {
  euro: ["Ta'mir o'tgan yili tugagan, hech narsa qilmasdan ko'chib kirsa bo'ladi.", "Yevrota'mir qilingan: polda laminat, hammom va oshxona koshinlangan.", "Ta'mirni o'zimiz uchun qilganmiz, ikki yil yashadik, kamchiligi chiqmadi."],
  designer: ["Loyiha asosida ta'mirlangan, shkaflar devor o'lchamiga moslab yasalgan.", "Ta'mir dizayner bilan qilingan: chiroqlar guruhlarga bo'lingan, oshxona buyurtma asosida yig'ilgan."],
  cosmetic: ["Devorlar yaqinda bo'yalgan, hamma narsa toza va ishlaydi.", "Oddiy, ozoda ta'mir. Yashab turib asta-sekin yangilash mumkin.", "Kosmetik ta'mir bor, santexnika almashtirilgan."],
  capital: ["Quvurlar va elektr simlari to'liq almashtirilgan, pol qaytadan quyilgan.", "Kapital ta'mirdan chiqqan: tom, quvur va derazalar yangi."],
  needs: ["Ta'mir talab, narxi shunga qarab qo'yilgan.", "Eski holatda, lekin devorlari butun, nam tortgan joyi yo'q. Ta'mirni o'zingizga moslab qilasiz."],
  none: ["Quruvchidan olingan holatda: suvoq qilingan, pol tayyor, qolgani sizning didingizga.", "Ichki pardoz qilinmagan, shuning uchun xonalarni o'zingizga qulay qilib bezaysiz."],
};
const CONDITION_RU: Record<Condition, string[]> = {
  euro: ['Ремонт закончили в прошлом году, можно заезжать и жить.', 'Сделан хороший ремонт: ламинат, плитка на кухне и в ванной.'],
  designer: ['Ремонт по проекту, шкафы сделаны по размеру стен.', 'С ремонтом помогал дизайнер, кухня собрана на заказ.'],
  cosmetic: ['Стены недавно покрасили, всё чисто и работает.', 'Простой аккуратный ремонт, сантехнику поменяли.'],
  capital: ['Трубы и проводку поменяли полностью, пол залили заново.', 'После капитального ремонта: новые окна и трубы.'],
  needs: ['Нужен ремонт, цена это учитывает.', 'Состояние старое, но стены целые и сырости нет.'],
  none: ['Состояние от застройщика: штукатурка и стяжка готовы, остальное на ваш вкус.', 'Без внутренней отделки, можно сделать всё под себя.'],
};
type ShopCondition = 'euro' | 'cosmetic' | 'capital';
const SHOP_UZ: Record<ShopCondition, string> = { euro: "Ta'mir yangi, pol va chiroqlar tayyor, darhol ish boshlasa bo'ladi.", cosmetic: "Devorlar bo'yalgan, joy toza saqlangan.", capital: "Elektr simlari, quvurlar va derazalar yangilangan." };
const SHOP_RU: Record<ShopCondition, string> = { euro: 'Ремонт новый, пол и освещение готовы, можно сразу начинать работу.', cosmetic: 'Стены покрашены, помещение чистое.', capital: 'Проводку, трубы и окна обновили.' };
const CONTACT_UZ = ["Ko'rish uchun bir kun oldin yozing.", "Ish kunlari soat 18 dan keyin ko'rsataman.", "Qo'ng'iroq qiling yoki shu yerga yozing, javob beraman.", "Dam olish kunlari istalgan vaqtda ko'rsatamiz.", "Savollaringizni yozib qoldiring, kechqurun javob beraman."];
const CONTACT_RU = ['Напишите за день до просмотра.', 'По будням показываю после 18:00.', 'Звоните или пишите сюда, отвечу.', 'В выходные покажем в удобное время.'];
const TERMS_UZ: Record<Deal, string[]> = {
  sale: ['Hujjatlar tayyor, egasi bitta.', "Joyini ko'rib, yoqsa, narxni gaplashamiz.", "Notariusni o'zingiz tanlang, biz uchun farqi yo'q."],
  rent: ["Kommunal to'lovlar alohida, hisoblagich bo'yicha.", "Bir oylik to'lov garov sifatida olinadi, chiqishda qaytaramiz.", 'Kamida yarim yilga beramiz.', "Uzoq muddatga olganlarga narxni o'zgartirmaymiz.", 'Shartnoma tuzamiz, har oy tilxat beramiz.'],
  daily: ['Kirish soat 14:00 dan, chiqish 12:00 gacha.', 'Choyshab, sochiq va idish-tovoq bor.', 'Ikki kechadan boshlab qabul qilamiz.', "Kech kelsangiz ham kutib olamiz, faqat oldindan ayting.", 'Uch kundan oshsa, narxini tushiramiz.'],
};
const VACANCY_UZ = ["Hozir bo'sh turibdi, bitimdan keyin kalitni darhol beramiz.", "Bitimdan keyin bir oy ichida bo'shatib beramiz."];
const TERMS_RU: Record<Deal, string[]> = {
  sale: ['Документы готовы, собственник один.', 'После просмотра можно обсудить цену.', 'Сейчас никто не живёт, ключи отдадим сразу после сделки.', 'Нотариуса можете выбрать сами.'],
  rent: ['Коммунальные услуги оплачиваются отдельно по счётчикам.', 'Берём залог за один месяц, при выезде возвращаем.', 'Сдаём не меньше чем на полгода.', 'Заключаем договор.'],
  daily: ['Заезд с 14:00, выезд до 12:00.', 'Есть постельное бельё, полотенца и посуда.', 'Принимаем от двух ночей.'],
};

function describeUz({ R, deal, type, rooms, area, cond, floor, floors, tashkent, mortgage, office }: Ctx) {
  const near = ["Maktab va bog'cha piyoda yo'lda.", 'Bekatgacha besh daqiqa yuriladi.', "Yaqinda dorixona va kichik do'kon bor.", 'Bozor yaqin, mashinasiz ham borib kelinadi.', "Qo'shnilar tinch, hovli toza saqlanadi.", 'Yaqin atrofda xiyobon bor, kechqurun sayr qilish mumkin.', "Katta yo'ldan ichkarida, shuning uchun shovqin kam.", ...(tashkent ? [`Metrogacha piyoda taxminan ${R.int(6, 18)} daqiqa.`] : [])];
  const terms = `${deal === 'sale' ? `${R.pick(VACANCY_UZ)} ${R.pick(TERMS_UZ.sale)}` : some(R, TERMS_UZ[deal], 2)}${mortgage ? " Ipotekaga ham sotamiz, faqat bankingiz bilan oldindan gaplashib oling." : ''}\n\n${R.pick(CONTACT_UZ)}`;
  if (type === 'apartment') {
    const detail = [`Oshxona ${R.int(8, 14)} m², oilaviy stol bemalol sig'adi.`, 'Derazalar ikki tomonga qaragan, yozda shamollatish oson.', "Derazadan hovli ko'rinadi.", "Balkon oynalangan, kir yoyish va gullar uchun joy bor.", 'Hammom va hojatxona alohida.', 'Oftob ertalabdan tushgacha tushadi.', "Yo'lakda kiyim va poyabzal uchun o'rnatilgan shkaf bor.", 'Issiq suv va gaz uzilmaydi.', ...(floor === 1 ? ['Birinchi qavat, lekin poydevor baland, derazalar yerdan ancha tepada.'] : []), ...(floor === floors && floor! > 1 ? ["Oxirgi qavat, tomi yangilangan, oqmaydi."] : []), ...(floors! >= 9 ? ['Lift ishlaydi.'] : [])];
    return `${R.pick(CONDITION_UZ[cond!])} Maydoni ${area} m², ${floors} qavatli uyning ${floor}-qavati. ${some(R, detail, 2)}\n\n${some(R, near, 2)} ${terms}`;
  }
  if (type === 'house') {
    const detail = ['Hovlida tok, anor va ikki tup gilos bor.', 'Ayvonda yozda butun oila ovqatlanadi.', "Suv va gaz uyga kiritilgan, kanalizatsiya ishlaydi.", "Ikkita mashina uchun joy bor, darvoza katta.", "Oshxona alohida, tandir ham bor.", "Yerto'la quruq, qishki zaxira saqlaymiz.", "Qo'shni devorlar umumiy emas, uy atrofini aylanib o'tsa bo'ladi.", "Hovliga g'isht yotqizilgan, yomg'irda loy bo'lmaydi."];
    return `${rooms} xonali hovli, uyning maydoni ${area} m². ${R.pick(CONDITION_UZ[cond!])} ${some(R, detail, 3)}\n\n${some(R, near, 1)} ${terms}`;
  }
  if (type === 'land') {
    const detail = ["Yer tekis, to'rtburchak shaklda.", "Elektr ustuni chegaraning yonida turibdi.", "Gaz quvuri ko'chadan o'tgan.", "Yo'l asfalt, qishda ham mashina bemalol kiradi.", "Ariqdan suv keladi, ekin uchun yetadi.", "Qo'shnilar uy qurib, ko'chib kirgan.", "Chegara qoziqlar bilan belgilangan, kelib ko'rsangiz aniq bo'ladi."];
    return `${sotix(area)} sotix yer, jami ${area} m². ${some(R, detail, 4)}\n\nKadastr hujjatini ko'rishga kelganingizda ko'rsatamiz. ${R.pick(TERMS_UZ.sale.slice(0, 2))}\n\n${R.pick(CONTACT_UZ)}`;
  }
  const detail = office
    ? ["Uchta ish xonasi va kichik majlislar xonasi bor.", 'Internet kabeli har bir stolga tortilgan.', 'Konditsioner va isitish alohida boshqariladi.', "Mehmonlar uchun avtoturargoh bor.", 'Binoda kecha-kunduz navbatchi turadi.', 'Oshxona burchagi va ikkita hojatxona bor.']
    : ["Vitrina ko'chaga qaragan, oldidan odam ko'p o'tadi.", 'Orqada ombor va alohida kirish joyi bor.', "Oldin bu yerda nonvoyxona ishlagan, ventilyatsiya qolgan.", "Elektr quvvati kichik ishlab chiqarishga ham yetadi.", "Mahsulot tushirish uchun mashina orqa tomondan keladi.", "Belgi osish uchun joy tayyor."];
  return `${office ? 'Ofis uchun tayyor joy' : "Birinchi qavatdagi savdo joyi"}, ${area} m². ${SHOP_UZ[cond as ShopCondition]} ${some(R, detail, 3)}\n\n${terms}`;
}
function describeRu({ R, deal, type, rooms, area, cond, floor, floors, mortgage, office }: Ctx) {
  const near = ['Школа и детский сад в нескольких минутах пешком.', 'До остановки идти пять минут.', 'Рядом аптека и небольшой магазин.', 'Соседи спокойные, во дворе чисто.', 'Дом стоит в глубине квартала, шума мало.'];
  const terms = `${some(R, TERMS_RU[deal], 2)}${mortgage ? ' Продаём и в ипотеку, но заранее поговорите со своим банком.' : ''}\n\n${R.pick(CONTACT_RU)}`;
  if (type === 'apartment') return `${R.pick(CONDITION_RU[cond!])} Площадь ${area} м², ${floor} этаж из ${floors}. ${some(R, [`Кухня ${R.int(8, 14)} м², помещается большой стол.`, 'Окна на две стороны, летом легко проветрить.', 'Окна выходят во двор.', 'Балкон застеклён.', 'Санузел раздельный.', 'Солнце с утра до обеда.'], 2)}\n\n${some(R, near, 2)} ${terms}`;
  if (type === 'house') return `Дом с двором, комнат: ${rooms}, площадь ${area} м². ${R.pick(CONDITION_RU[cond!])} ${some(R, ['Во дворе виноград, гранат и две вишни.', 'Вода и газ заведены в дом.', 'Есть место для двух машин.', 'Отдельная кухня и тандыр.', 'Подвал сухой.'], 3)}\n\n${some(R, near, 1)} ${terms}`;
  if (type === 'land') return `Участок ${sotix(area)} соток, всего ${area} м². ${some(R, ['Место ровное, форма прямоугольная.', 'Электрический столб у самой границы.', 'Газ проходит по улице.', 'Дорога асфальтированная.', 'Соседи уже построились и живут.'], 3)}\n\nКадастровые документы покажем на месте. ${R.pick(CONTACT_RU)}`;
  return `${office ? 'Готовое помещение под офис' : 'Торговое помещение на первом этаже'}, ${area} м². ${SHOP_RU[cond as ShopCondition]} ${some(R, office ? ['Интернет подведён к каждому столу.', 'Кондиционер и отопление регулируются отдельно.', 'Есть парковка для гостей.'] : ['Витрина выходит на улицу, мимо проходит много людей.', 'Сзади склад и отдельный вход.', 'Мощности хватит и для небольшого производства.'], 2)}\n\n${terms}`;
}
const ADJ_UZ: Record<Condition, string> = { euro: "Yevrota'mirli", designer: "Dizayner ta'mirli", cosmetic: 'Ozoda', capital: "Kapital ta'mirdan chiqqan", needs: "Ta'mir talab", none: "Pardozsiz" };
function titleOf(x: Ctx, ru: boolean) {
  const { R, deal, type, rooms, area, cond, floor, place, office } = x;
  if (ru) {
    const tail = { sale: '', rent: ' в аренду', daily: ' посуточно' }[deal];
    if (type === 'apartment') return R.pick([`${rooms}-комнатная квартира${tail}, ${place}`, `${rooms}-комнатная квартира${tail}, ${area} м², ${place}`]);
    if (type === 'house') return `Дом с двором${tail}, комнат: ${rooms}, ${place}`;
    if (type === 'land') return `Участок ${sotix(area)} соток, ${place}`;
    return `${office ? 'Офис' : 'Помещение под магазин'}${tail}, ${area} м², ${place}`;
  }
  if (type === 'land') return R.pick([`${sotix(area)} sotix yer, ${place}`, `Uy qurish uchun ${sotix(area)} sotix yer, ${place}`, `${place}da yer uchastkasi, ${area} m²`]);
  if (type === 'commercial') return office ? R.pick([`Ofis, ${area} m², ${place}`, `${place}da tayyor ofis, ${area} m²`]) : R.pick([`Do'kon uchun joy, ${area} m², ${place}`, `Ko'cha bo'yidagi savdo joyi, ${place}`, `${place}da do'kon, ${area} m²`]);
  if (type === 'house') return deal === 'daily' ? `Tokzorli hovli kunlik, ${rooms} xona, ${place}` : deal === 'rent' ? `Hovlili uy ijaraga, ${rooms} xona, ${place}` : R.pick([`${rooms} xonali hovli, ${place}`, `${ADJ_UZ[cond!]} hovli, ${rooms} xona, ${place}`, `${place}da ayvonli uy, ${area} m²`, `Bog'li hovli, ${rooms} xona, ${place}`]);
  if (deal === 'rent') return R.pick([`${rooms} xonali kvartira ijaraga, ${place}`, `${place}da ijaraga ${rooms} xona, ${area} m²`, `${ADJ_UZ[cond!]} ${rooms} xonali kvartira ijaraga, ${place}`]);
  if (deal === 'daily') return R.pick([`Kunlik kvartira, ${rooms} xona, ${place}`, `${place}da kunlik ${rooms} xonali kvartira`, `Safarga kelganlar uchun ${rooms} xona, ${place}`]);
  return R.pick([`${rooms} xonali kvartira, ${place}, ${area} m²`, `${ADJ_UZ[cond!]} ${rooms} xonali kvartira, ${place}`, `${place}da ${rooms} xonali kvartira, ${floor}-qavat`, `${rooms} xona, ${area} m², ${place}`]);
}

/** Kartalar yonma-yon bir xil rasm bilan chiqmasligi uchun: to'plam tugamaguncha takrorlanmaydi. */
const deck = (R: Rng, n: number) => { let left: number[] = []; return () => (left.length ? left : (left = R.shuffle(Array.from({ length: n }, (_, i) => i)))).pop()!; };
const step = (v: number, s: number) => Math.max(s, Math.round(v / s) * s);

function listingMaker(R: Rng, usd: number) {
  const panel = deck(R, PANEL_FLOORS.length), tower = deck(R, TOWER_FLOORS.length), plot = deck(R, PLOTS.length), living = deck(R, 9), kitchen = deck(R, 8), bedroom = deck(R, 8), hovli = deck(R, 5), shop = deck(R, 5), office = deck(R, 4);
  let turn = 0;
  return (region: Region, district: District) => {
    const T = region.id === 1, city = T || district.slug.endsWith('-shahri');
    const t = R(), type: PropertyType = T ? (t < 0.76 ? 'apartment' : t < 0.87 ? 'house' : t < 0.97 ? 'commercial' : 'land') : t < (city ? 0.6 : 0.2) ? 'apartment' : t < 0.78 ? 'house' : t < 0.91 ? 'land' : 'commercial';
    const k = R(), deal: Deal = type === 'land' ? 'sale' : type === 'commercial' ? (k < 0.4 ? 'sale' : 'rent') : k < 0.6 ? 'sale' : k < (city ? 0.89 : 0.95) ? 'rent' : 'daily';
    const isOffice = type === 'commercial' && R.chance(0.45), perM2 = T ? TASHKENT[district.slug]![1] : SHARE[region.id]![1] * (city ? 1 : 0.78);
    let rooms: number | null = null, floor: number | null = null, floors: number | null = null, area: number, cond: Condition | null = null, photos: string[], usdPrice: number;
    const factor = { needs: 0.84, none: 0.8, cosmetic: 0.94, capital: 1, euro: 1.08, designer: 1.24 };
    const pickCond = (sale: boolean): Condition => { const c = R(); return sale ? (c < 0.3 ? 'euro' : c < 0.52 ? 'cosmetic' : c < 0.66 ? 'capital' : c < 0.79 ? 'needs' : c < 0.9 ? 'none' : 'designer') : c < 0.5 ? 'euro' : c < 0.82 ? 'cosmetic' : c < 0.92 ? 'capital' : 'designer'; };
    turn++;
    if (type === 'apartment') {
      const r = R(), high = city && R.chance(T ? 0.46 : 0.2), b = high ? tower() : panel(), name = `${high ? 'tower' : 'panel'}-${b}`;
      rooms = r < 0.16 ? 1 : r < 0.49 ? 2 : r < 0.81 ? 3 : r < 0.95 ? 4 : 5;
      area = Math.round(R.num([30, 45, 62, 84, 115][rooms - 1]!, [42, 64, 88, 118, 160][rooms - 1]!) * (high ? 1.1 : 1));
      floors = (high ? TOWER_FLOORS : PANEL_FLOORS)[b]!; floor = R.int(1, floors); cond = pickCond(deal === 'sale');
      if (cond === 'needs' || cond === 'none') photos = [`${name}-day`, `${name}-dusk`, `plan-${rooms}-${R.int(0, 1)}`];
      else {
        const inside = [`living-${living()}`, `kitchen-${kitchen()}`, ...(rooms > 1 ? [`bedroom-${bedroom()}`] : []), ...(R.chance(0.7) ? [`plan-${rooms}-${R.int(0, 1)}`] : [])];
        const out = R.chance(0.4) ? [`${name}-day`, `${name}-dusk`] : [`${name}-${R.chance(0.6) ? 'day' : 'dusk'}`], first = turn % 5;
        photos = first < 2 ? [...out, ...inside] : [inside[first === 4 ? Math.min(2, rooms) : first === 3 ? 1 : 0]!, ...out, ...inside];
      }
      usdPrice = area * perM2 * factor[cond] * R.num(0.92, 1.1);
    } else if (type === 'house') {
      const b = hovli(); rooms = R.int(3, 7); area = R.int(rooms * 21, rooms * 32); floors = 1; cond = pickCond(deal === 'sale'); if (cond === 'none') cond = 'cosmetic';
      photos = [`hovli-${b}-${R.chance(0.6) ? 'day' : 'dusk'}`, `hovli-${b}-day`, `living-${R.pick([2, 5, 8])}`, `kitchen-${kitchen()}`, `bedroom-${bedroom()}`];
      if (cond === 'needs') photos = [`hovli-${b}-day`, `hovli-${b}-dusk`, `kitchen-${kitchen()}`];
      usdPrice = area * perM2 * 0.95 * factor[cond] * R.num(0.85, 1.2);
    } else if (type === 'land') {
      const b = plot(); area = PLOTS[b]![0] * PLOTS[b]![1]; photos = R.pick([['wide', 'near', 'view'], ['view', 'near', 'wide'], ['near', 'wide', 'view']]).map((v) => `land-${b}-${v}`);
      usdPrice = area * perM2 * (T ? 0.16 : 0.055) * R.num(0.8, 1.25);
    } else {
      area = isOffice ? R.int(60, 220) : R.int(28, 180); cond = R.pick<ShopCondition>(['euro', 'cosmetic', 'capital']);
      if (isOffice) { const b = tower(), o = office(); floors = TOWER_FLOORS[b]!; floor = R.int(1, 5); photos = R.chance(0.6) ? [`office-${o}`, `tower-${b}-day`, 'plan-0-0'] : [`tower-${b}-dusk`, `office-${o}`, 'plan-0-1']; }
      else { const b = shop(); floors = b % 2 ? 2 : 1; floor = 1; photos = [`shop-${b}-${R.chance(0.65) ? 'day' : 'dusk'}`, `shop-${b}-day`, `shop-${b}-dusk`, `plan-0-${R.int(0, 1)}`]; }
      usdPrice = area * perM2 * 1.25 * factor[cond] * R.num(0.85, 1.25);
    }
    let currency: 'usd' | 'uzs' = 'usd', price: number;
    if (deal === 'sale') { currency = R.chance(T ? 0.07 : 0.2) ? 'uzs' : 'usd'; price = currency === 'usd' ? step(usdPrice, 500) : step(usdPrice * usd, 5_000_000); }
    else if (deal === 'rent') { const m = usdPrice / R.num(165, 205); currency = R.chance(0.4) ? 'uzs' : 'usd'; price = currency === 'usd' ? step(m, 10) : step(m * usd, 100_000); }
    else { currency = R.chance(0.85) ? 'uzs' : 'usd'; const d = (16 + usdPrice / 5200) * R.num(0.9, 1.15); price = currency === 'usd' ? step(d, 5) : step(d * usd, 10_000); }
    const live = cond !== 'needs' && cond !== 'none', am = (list: [Amenity, number][]) => list.filter(([, p]) => R.chance(p)).map(([a]) => a);
    const amenities = type === 'land' ? am([['gas', 0.5]]) : type === 'commercial' ? am([['conditioner', 0.8], ['internet', 0.7], ['parking', 0.6], ['security', 0.45], ['furniture', isOffice ? 0.6 : 0.1]])
      : am([['furniture', live ? (deal === 'sale' ? 0.5 : 0.95) : 0], ['appliances', live ? (deal === 'sale' ? 0.4 : 0.9) : 0], ['conditioner', live ? 0.8 : 0.1], ['internet', live ? 0.75 : 0.2], ['gas', 0.85], ['parking', 0.55], ['elevator', type === 'apartment' && floors! >= 9 ? 1 : 0], ['balcony', type === 'apartment' ? 0.75 : 0], ['playground', type === 'apartment' ? 0.6 : 0], ['security', floors! >= 12 ? 0.7 : 0.08], ['garage', type === 'house' ? 0.5 : 0], ['garden', type === 'house' ? 0.9 : 0]]);
    const ru = R.chance(0.17), name = district.name, place = ru ? name.ru.replace(/^Город /, '') : name.uz.replace(/ (tumani|shahri)$/, '');
    const mortgage = deal === 'sale' && (type === 'apartment' || type === 'house') && cond !== 'needs' && R.chance(0.42);
    const ctx: Ctx = { R, deal, type, rooms, area, cond, floor, floors, place, tashkent: T, mortgage, office: isOffice };
    const spread = T ? 0.011 : city ? 0.014 : 0.018;
    return {
      deal, type, rooms, floor, floors, area, condition: cond, amenities, mortgage, price, currency, regionId: region.id, districtId: district.id,
      title: titleOf(ctx, ru), description: ru ? describeRu(ctx) : describeUz(ctx),
      address: type === 'land' ? `${R.pick(STREETS)} mahallasi` : `${R.pick(STREETS)} ko'chasi, ${R.int(2, 140)}-uy`,
      lat: +(district.lat + R.num(-spread, spread)).toFixed(6), lng: +(district.lng + R.num(-spread, spread) * 1.25).toFixed(6),
      photos: [...new Set(photos)].slice(0, 6).map(photoUrl),
    };
  };
}

const REVIEWS: [rating: number, body: string][] = [
  [5, "Uch kun ichida uchta uy ko'rsatdi, uchalasi ham so'raganimizdek edi. Ikkinchisini oldik."], [5, "Hujjatdagi bitta xatoni bitimdan oldin topib, to'g'rilatib berdi. Rahmat."], [5, 'Показал квартиру вечером после работы, ответил на все вопросы. Договор составили спокойно, без спешки.'],
  [5, "Telefonga doim javob beradi. Uyning kamchiliklarini ham o'zi aytdi, shu yoqdi."], [5, "Ota-onamga hovli topishda yordam berdi. Joyiga o'zi olib bordi."], [5, "Narxni sotuvchi bilan o'zi gaplashib, ancha tushirib berdi."], [4, "Ishini biladi. Faqat birinchi uchrashuvga yarim soat kechikdi."], [4, 'Всё прошло хорошо, но часть фотографий в объявлении была старой.'],
  [4, "Yaxshi maslahat berdi, lekin dam olish kunlari bog'lanish qiyin ekan."], [4, "Uy e'londagidek chiqdi. Vositachi haqini oldindan aytgani ma'qul bo'lardi."], [4, 'Быстро нашёл вариант для аренды. С ключами пришлось подождать один день.'], [3, "Uyni ko'rsatdi, ammo mahalla haqida ko'p savolimga javob bera olmadi."], [3, "E'londagi uy berilib bo'lgan ekan, o'rniga boshqasini taklif qildi."],
  [3, 'В разговоре вежлив, но на сообщения отвечает только на следующий день.'], [2, "Uchrashuvni ikki marta ko'chirdi, oxiri boshqa odam bilan ko'rdik."], [5, 'Помогла сравнить три квартиры и честно сказала, какую брать не стоит.'],
];
type Say = [who: 'b' | 's', body: string];
const TALKS: { type: PropertyType; deal: Deal; say: Say[] }[] = [
  { type: 'apartment', deal: 'sale', say: [['b', "Assalomu alaykum. Kvartira hali sotilmadimi?"], ['s', "Va alaykum assalom. Yo'q, turibdi. Qachon ko'rmoqchisiz?"], ['b', "Shanba kuni ertalab bo'ladimi? Turmush o'rtog'im bilan boramiz."], ['s', "Bo'ladi, soat 10 da kutaman. Hujjatlarni ham tayyorlab qo'yaman."]] },
  { type: 'apartment', deal: 'rent', say: [['b', "Salom. Kommunal oyiga taxminan qancha chiqadi?"], ['s', "Yozda kamroq, qishda isitish bilan ko'proq. O'tgan oylarning kvitansiyasini ko'rsataman."], ['b', "Yaxshi. Mushugimiz bor, bo'ladimi?"], ['s', "Bo'ladi, faqat mebelga ehtiyot bo'lsangiz bas."], ['b', "Rahmat, ertaga qo'ng'iroq qilaman."]] },
  { type: 'apartment', deal: 'sale', say: [['b', 'Здравствуйте. Торг возможен?'], ['s', 'Здравствуйте. После просмотра обсудим. Когда вам удобно?'], ['b', 'В четверг после шести.'], ['s', 'Договорились, адрес пришлю утром.']] },
  { type: 'house', deal: 'sale', say: [['b', "Hovlining eni va bo'yi qancha?"], ['s', "Rejada bor, kelsangiz birga o'lchab ham ko'ramiz."], ['b', 'Ichimlik suvi markazdan keladimi?'], ['s', "Ha, markazdan. Bundan tashqari hovlida quduq ham bor."]] },
  { type: 'land', deal: 'sale', say: [['b', "Yer uy qurish uchunmi yoki tomorqami?"], ['s', "Uy qurish uchun. Kadastr hujjatini ko'rsataman, o'zingiz ham tekshirib ko'ring."], ['b', "Yaxshi, yakshanba kuni boramiz."]] },
  { type: 'commercial', deal: 'rent', say: [['b', "Bu yerda kichik qahvaxona ochsa bo'ladimi?"], ['s', "Bo'ladi, suv va ventilyatsiya bor. Elektr quvvatini elektrik bilan ko'rib oling."]] },
  { type: 'apartment', deal: 'daily', say: [['b', "Juma kunidan uch kechaga bo'shmi?"], ['s', "Ha, bo'sh. Necha kishi kelasizlar?"], ['b', "Uch kishi. Poyezd kechqurun soat 10 da keladi."], ['s', "Muammo yo'q, kutib olaman."], ['b', 'Zo\'r, rahmat!']] },
  { type: 'apartment', deal: 'rent', say: [['b', "Assalomu alaykum, kvartira 1-sanadan bo'shaydimi?"]] },
];
const LEADS: { kind: LeadKind; intent?: LeadIntent; type?: PropertyType; region?: number; amount?: number; currency?: 'uzs' | 'usd'; down?: number; comment: string; share: boolean; status?: string }[] = [
  { kind: 'mortgage', intent: 'buy', type: 'apartment', region: 1, amount: 420_000_000, currency: 'uzs', down: 25, comment: "Ikki xonali uy qidiryapmiz, ikkalamiz ham ishlaymiz.", share: true },
  { kind: 'mortgage', intent: 'buy', type: 'apartment', region: 12, amount: 300_000_000, currency: 'uzs', down: 30, comment: "Oylik to'lov 5 million so'mdan oshmasa yaxshi bo'lardi.", share: true },
  { kind: 'mortgage', intent: 'buy', type: 'house', region: 5, amount: 510_000_000, currency: 'uzs', down: 40, comment: "Hovli uchun ham ipoteka berishadimi, shuni bilmoqchiman.", share: false, status: 'in_progress' },
  { kind: 'consultation', intent: 'buy', type: 'apartment', region: 1, amount: 75_000, currency: 'usd', comment: 'Yunusobod yoki Mirzo Ulug\'bekda 3 xona. Maktabga yaqin bo\'lsin.', share: true },
  { kind: 'consultation', intent: 'sell', type: 'apartment', region: 1, amount: 58_000, currency: 'usd', comment: "Onamning uyini sotmoqchimiz, narxini qanday qo'yishni bilmaymiz.", share: true, status: 'in_progress' },
  { kind: 'consultation', intent: 'rent', type: 'apartment', region: 1, amount: 500, currency: 'usd', comment: "Uch oyga ish safariga kelyapman, mebelli kvartira kerak.", share: true },
  { kind: 'consultation', intent: 'lease', type: 'commercial', region: 4, amount: 900, currency: 'usd', comment: "Bo'sh turgan do'konni ijaraga bermoqchiman.", share: true },
  { kind: 'consultation', intent: 'buy', type: 'land', region: 2, amount: 30_000, currency: 'usd', comment: 'Shahardan bir soatlik yo\'lda 6–8 sotix yer.', share: true, status: 'done' },
  { kind: 'consultation', intent: 'buy', type: 'house', region: 3, amount: 60_000, currency: 'usd', comment: 'Katta oila uchun hovli, kamida 5 xona.', share: false },
  { kind: 'partnership', comment: "Baholash bilan shug'ullanamiz, hamkorlik qilmoqchimiz.", share: false },
  { kind: 'partnership', region: 12, comment: "Samarqandda to'rt kishilik agentlikmiz. Hamma e'lonlarimizni bir hisobdan yuritsak bo'ladimi?", share: false, status: 'in_progress' },
  { kind: 'support', comment: "E'lonimdagi xaritada joy noto'g'ri ko'rinyapti.", share: false, status: 'done' },
];

const agentPhone = (i: number) => `+9989000001${String(i + 1).padStart(2, '0')}`, ownerPhone = (i: number) => `+9989000002${String(i + 1).padStart(2, '0')}`;

/** Demo odamlarni hamma e'lon, to'lov va arizalari bilan o'chiradi. Administrator, maqolalar va boshqalarning ma'lumoti qoladi. */
export async function dropDemo(db: Db): Promise<number> {
  const phones = [...AGENTS.map((_, i) => agentPhone(i)), ...OWNERS.map((_, i) => ownerPhone(i))];
  return db.tx(async (q) => {
    // Pul jadvallari foydalanuvchini o'chirishga yo'l qo'ymaydi (on delete restrict), shuning uchun avval ular
    for (const table of ['donations', 'ledger', 'payments']) await q.query(`delete from ${table} where user_id in (select id from users where phone = any($1))`, [phones]);
    await q.query('delete from leads where phone = any($1)', [phones]);
    return (await q.query('delete from users where phone = any($1) returning id', [phones])).rows.length;
  });
}

/** Demo ma'lumot bir marta yoziladi: demo admin bilan birinchi demo rieltor bor bo'lsa, hech narsa o'zgarmaydi. */
export async function seedDemo(db: Db): Promise<boolean> {
  if ((await db.query('select 1 from users where phone = $1', [agentPhone(0)])).rows.length) return false;
  const R = rng('darcha-demo-1');
  await db.tx(async (q) => {
    const usd = await usdRate(q), ago = (days: number) => new Date(Date.now() - days * 86_400_000);
    const one = async (sql: string, params: unknown[]) => (await q.query<{ id: number }>(`${sql} returning id`, params)).rows[0]!.id;

    await q.query(`insert into users(phone, name, role, verified_at, created_at) values ($1, 'Darcha administratori', 'admin', now(), $2)
      on conflict (phone) do update set role = 'admin', name = coalesce(users.name, excluded.name)`, [ADMIN, ago(400)]);
    const person = async (phone: string, name: string, role: string, verified: boolean, days: number, about: string | null) => ({
      phone, name, count: 0, id: await one('insert into users(phone, name, role, verified_at, about, created_at) values ($1,$2,$3,$4,$5,$6)', [phone, name, role, verified ? ago(days * 0.8) : null, about, ago(days)]),
    });
    const agents = [], owners = [];
    for (const [i, a] of AGENTS.entries()) agents.push({ ...a, cap: a.plan ? (a.plan === 'pro' ? 80 : 20) : 4, ...(await person(agentPhone(i), a.name, 'agent', a.verified, R.num(90, 700), a.about)) });
    for (const [i, name] of OWNERS.entries()) owners.push({ home: 0, cap: 4, ...(await person(ownerPhone(i), name, 'user', R.chance(0.3), R.num(45, 300), null)) });

    // E'lonlar: eng eskisidan yangisiga, id tartibi e'lon qilingan vaqtga mos tushadi
    const make = listingMaker(R, usd), where: Region[] = R.shuffle(REGIONS.flatMap((r) => Array.from({ length: SHARE[r.id]![0] }, () => r)));
    const tashkent = REGIONS[0]!.districts.flatMap((d) => Array.from({ length: TASHKENT[d.slug]![0] }, () => d));
    const extra = [...Array(6).fill('pending'), ...Array(3).fill('rejected'), ...Array(5).fill('archived')] as string[];
    const jobs = [...where.map((r, i) => ({ r, status: 'active', days: 40 * ((where.length - i) / where.length) ** 1.35 })), ...extra.map((status) => ({ r: R.pick(where), status, days: status === 'archived' ? R.num(45, 70) : R.num(0.05, 2) }))].sort((a, b) => b.days - a.days);
    const live: { id: number; userId: number; type: PropertyType; deal: Deal }[] = [], spend = new Map<number, { days: number; amount: number; kind: 'plan' | 'promo' | 'donation'; note: string | null }[]>();
    const pay = (id: number, s: { days: number; amount: number; kind: 'plan' | 'promo' | 'donation'; note: string | null }) => spend.set(id, [...(spend.get(id) ?? []), s]);
    const { rows: products } = await q.query<{ code: string; price: number }>('select code, price from promo_products');
    const cost = Object.fromEntries(products.map((p) => [p.code, p.price]));
    for (const [n, job] of jobs.entries()) {
      const centre = job.r.districts.find((d) => d.slug.endsWith('-shahri')) ?? job.r.districts[0]!;
      const district = job.r.id === 1 ? R.pick(tashkent) : R.chance(0.62) ? centre : R.pick(job.r.districts), l = make(job.r, district);
      const free = agents.filter((a) => a.regions.includes(job.r.id) && a.count < a.cap), own = owners.filter((o) => (o.home === job.r.id || !o.home) && o.count < o.cap);
      const byOwner = own.length > 0 && (free.length === 0 || R.chance(0.4)), s = byOwner ? (own.find((o) => o.home && R.chance(0.6)) ?? R.pick(own)) : R.pick(free);
      if ('home' in s) s.home = job.r.id;
      s.count++;
      const active = job.status === 'active', published = active || job.status === 'archived' ? ago(job.days) : null, bumped = active && R.chance(0.1) ? ago(job.days * R.num(0.2, 0.7)) : published;
      // Muddat 30 kun; undan eskilari egasi tomonidan uzaytirilgan hisoblanadi
      const expires = active ? ago(job.days < 26 ? job.days - 30 : -R.num(4, 24)) : job.status === 'archived' ? ago(job.days - 30) : null;
      // 17 — muqova navbati (5) bilan umumiy bo'luvchisi yo'q, aks holda TOP'dagi hamma kvartira bir xil turdagi rasm bilan chiqadi
      const vip = active && job.days > 1 && n % 8 === 3 ? Math.min(job.days - 0.5, R.num(0.3, 5.5)) : null, top = active && job.days > 1 && n % 17 === 6 ? Math.min(job.days - 0.5, R.num(0.3, 5.5)) : null;
      const id = await one(
        `insert into listings(user_id, deal, type, title, description, price, currency, area, rooms, floor, floors, condition, amenities, mortgage, by_owner, region_id, district_id, address, lat, lng,
           status, reject_reason, views, published_at, bumped_at, expires_at, vip_until, top_until, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30)`,
        [s.id, l.deal, l.type, l.title, l.description, l.price, l.currency, l.area, l.rooms, l.floor, l.floors, l.condition, l.amenities, l.mortgage, byOwner, l.regionId, l.districtId, l.address, l.lat, l.lng,
          job.status, job.status === 'rejected' ? R.pick(["Suratlar uyning o'ziniki emasga o'xshaydi. Haqiqiy suratlarni qo'ying.", "Narx noto'g'ri yozilganga o'xshaydi. Tekshirib, qayta yuboring."]) : null,
          active ? Math.round(R.num(4, 24) * (job.days + 1) * (vip ? 1.8 : 1)) : 0, published, bumped, expires, vip && ago(vip - 7), top && ago(top - 7), ago(job.days + R.num(0.1, 0.6)), bumped ?? ago(job.days)]);
      for (const [i, url] of l.photos.entries()) await q.query('insert into listing_photos(listing_id, url, position) values ($1,$2,$3)', [id, url, i]);
      if (vip) pay(s.id, { days: vip, amount: cost.vip!, kind: 'promo', note: `vip #${id}` });
      if (top) pay(s.id, { days: top, amount: cost.top!, kind: 'promo', note: `top #${id}` });
      if (active) live.push({ id, userId: s.id, type: l.type, deal: l.deal });
    }

    // Pul: avval to'ldirish, keyin xarajat — hammasi post() orqali, shuning uchun balans daftarga teng
    const { rows: plans } = await q.query('select code, price, days, vip_credits from plans');
    for (const a of agents) {
      const p = plans.find((x) => x.code === a.plan); if (!p) continue;
      const days = R.num(8, 25);
      pay(a.id, { days, amount: p.price, kind: 'plan', note: p.code });
      await q.query('insert into subscriptions(user_id, plan_code, expires_at, vip_credits) values ($1,$2,$3,$4)', [a.id, p.code, ago(days - p.days), p.vip_credits]);
    }
    const donors = [...agents.slice(0, 4), ...R.shuffle(owners).slice(0, 6)];
    for (const [i, d] of donors.entries()) pay(d.id, { days: 24 - i * 2.2, amount: [200_000, 50_000, 100_000, 500_000, 30_000, 20_000, 75_000, 150_000, 25_000, 50_000][i]!, kind: 'donation', note: i % 4 === 2 ? null : d.name });
    const donations: { userId: number; name: string | null; amount: number; days: number }[] = [];
    const dated = (userId: number, days: number) => q.query('update ledger set created_at = $2 where id = (select max(id) from ledger where user_id = $1)', [userId, ago(days)]);
    for (const [userId, items] of spend) {
      items.sort((a, b) => b.days - a.days);
      const total = items.reduce((s, x) => s + x.amount, 0), first = items[0]!.days + 0.05, amount = Math.ceil(total / 50_000) * 50_000 + R.int(0, 3) * 50_000;
      const paymentId = await one(`insert into payments(user_id, provider, amount, state, accepted_at, paid_at, created_at) values ($1, 'test', $2, 'paid', $3, $3, $3)`, [userId, amount, ago(first)]);
      await post(q, userId, amount, 'topup', 'test', paymentId); await dated(userId, first);
      for (const x of items) {
        await post(q, userId, -x.amount, x.kind, x.kind === 'donation' ? null : x.note); await dated(userId, x.days);
        if (x.kind === 'donation') donations.push({ userId, name: x.note, amount: x.amount, days: x.days });
      }
    }
    for (const d of donations.sort((a, b) => b.days - a.days)) await q.query('insert into donations(user_id, name, amount, created_at) values ($1,$2,$3,$4)', [d.userId, d.name, d.amount, ago(d.days)]);

    // Sharhni faqat sotuvchi bilan bog'langan odam yozadi — qoida API'dagidek
    const interest = (listingId: number, userId: number, kind: string, days: number) => q.query('insert into interests(listing_id, user_id, kind, created_at) values ($1,$2,$3,$4) on conflict do nothing', [listingId, userId, kind, ago(days)]);
    for (const [i, a] of agents.entries()) {
      const authors = R.shuffle(owners).slice(0, [4, 5, 2, 4, 1, 3, 0, 3, 5, 4, 2, 1, 3, 2][i]!), theirs = live.filter((l) => l.userId === a.id);
      for (const o of authors) {
        if (!theirs.length) break;
        const days = R.num(1, 35), [rating, body] = R.pick(i === 4 || i === 11 ? REVIEWS.slice(6, 15) : REVIEWS);
        await interest(R.pick(theirs).id, o.id, 'phone', days + 2);
        await q.query('insert into reviews(seller_id, author_id, rating, body, created_at) values ($1,$2,$3,$4,$5)', [a.id, o.id, rating, body, ago(days)]);
      }
    }
    for (const o of owners) for (const l of R.shuffle(live.filter((x) => x.userId !== o.id)).slice(0, R.int(0, 4))) {
      const days = R.num(0.2, 20);
      await q.query('insert into favorites(user_id, listing_id, created_at) values ($1,$2,$3)', [o.id, l.id, ago(days)]); await interest(l.id, o.id, 'favorite', days);
    }
    for (const [i, t] of TALKS.entries()) {
      const l = live.filter((x) => x.type === t.type && x.deal === t.deal).at(-1 - i * 2) ?? live.find((x) => x.type === t.type)!, buyer = owners.find((o, k) => k >= i * 3 && o.id !== l.userId)!;
      const start = 0.4 + i * 0.7, at = (k: number) => ago(start - k * 0.012), last = t.say.length - 1;
      const c = await one('insert into conversations(listing_id, buyer_id, seller_id, created_at, last_message_at) values ($1,$2,$3,$4,$5)', [l.id, buyer.id, l.userId, at(0), at(last)]);
      for (const [k, [who, body]] of t.say.entries()) await q.query('insert into messages(conversation_id, sender_id, body, created_at, read_at) values ($1,$2,$3,$4,$5)', [c, who === 'b' ? buyer.id : l.userId, body, at(k), k === last && i % 2 ? null : at(k + 0.5)]);
      await interest(l.id, buyer.id, 'message', start);
    }
    for (const [i, l] of LEADS.entries()) {
      const o = owners[(i * 5) % owners.length]!, days = 1 + i * 1.9;
      await q.query(`insert into leads(kind, user_id, intent, property_type, region_id, amount, currency, down_payment, name, phone, comment, shared_until, status, created_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [l.kind, i % 3 ? o.id : null, l.intent ?? null, l.type ?? null, l.region ?? null, l.amount ?? null, l.currency ?? 'uzs', l.down ?? null, o.name, o.phone, l.comment, l.share ? ago(days - 30) : null, l.status ?? 'new', ago(days)]);
    }
    await seedArticles(q, ago);
  });
  return true;
}

async function seedArticles(q: Q, ago: (days: number) => Date) {
  for (const [i, a] of ARTICLES.entries()) {
    await q.query(
      `insert into articles(slug, category, title_uz, title_ru, title_en, summary_uz, summary_ru, summary_en, body_uz, body_ru, body_en, cover, published_at, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$13) on conflict (slug) do nothing`,
      [a.slug, a.category, a.title.uz, a.title.ru, a.title.en, a.summary.uz, a.summary.ru, a.summary.en, a.body.uz, a.body.ru, a.body.en, photoUrl(a.cover), ago(2 + ((i * 5) % 9) * 4)]);
  }
}
