import type { PropertyType } from '@shared';
import { dict } from './index';

const nOf = (n: number, one: string, few: string, many: string) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};
/** "5-yanvar" → "5-yanvargacha", "5-yanvar, 2027" → "2027-yil 5-yanvargacha" */
const gacha = (d: string) => `${d.replace(/^(.+), (\d{4})$/, '$2-yil $1')}gacha`;
const days = (n: number) => `${n} ${nOf(n, 'день', 'дня', 'дней')}`;

export const sell = dict({
  uz: {
    post: { title: "E'lon berish", lead: "Hudud, narx, sarlavha va bitta surat shart. Qolganini ham to'ldirsangiz, qiziqqanlarning savoli kamroq va aniqroq bo'ladi." },
    edit: {
      title: "E'lonni tahrirlash", reason: 'Rad etish sababi',
      lead: {
        draft: "Qoralamani faqat siz ko'rasiz. Tayyor bo'lgach, tekshiruvga yuboring.", pending: "E'lon hozir tekshiruvda. O'zgarishlar ham shu tekshiruvga kiradi.",
        active: "Faqat narxni o'zgartirsangiz, e'lon joyida qoladi. Boshqa narsani o'zgartirsangiz, u qayta tekshiriladi va shu vaqtda qidiruvda ko'rinmaydi.",
        rejected: "Sababni tuzatib saqlang, e'lon yana tekshiruvga ketadi.", archived: "E'lon arxivda. Saqlaganingizdan keyin uni «E'lonlarim» sahifasidan qayta joylang.",
      },
    },
    restored: 'Oldin yozganlaringizni tikladik.', clear: 'Hammasini tozalash', clearText: "Formaga yozganlaringiz va qo'shgan suratlaringiz o'chadi.",
    section: { deal: 'Nima qilmoqchisiz?', place: 'Qayerda joylashgan?', facts: "Ma'lumotlari", price: "Qancha so'raysiz?", photos: 'Suratlar', text: 'Sarlavha va tavsif', contact: "Bog'lanish" },
    deal: { sale: 'Sotaman', rent: 'Ijaraga beraman', daily: 'Kunlik ijaraga beraman' },
    f: {
      deal: 'Bitim turi', type: 'Mulk turi', region: 'Hudud', district: 'Tuman yoki shahar', choose: 'Tanlang', address: "Ko'cha yoki mo'ljal", addressHint: "Uy raqami shart emas, taniqli mo'ljal yetadi",
      area: 'Maydoni', sotix: (n: string) => `${n} sotix`, rooms: 'Xonalar soni', floor: 'Qavati', floors: 'Binodagi qavatlar', storeys: 'Uydagi qavatlar', condition: "Ta'miri", noCondition: "Ko'rsatilmagan", amenities: 'Nimalari bor',
      price: { sale: 'Narxi', rent: 'Bir oylik narxi', daily: 'Bir kunlik narxi' }, currency: 'Valyuta', mortgage: 'Ipotekaga ham sotaman', byOwner: 'Men uy egasiman, vositachi emasman',
      title: 'Sarlavha', suggestion: 'Tayyor variant', use: "Shuni qo'yish", description: 'Tavsif', descriptionHint: "Hujjatlari, yo'l, maktab, qo'shnilar, nega sotilayotgani: odamlar birinchi bo'lib shularni so'raydi.",
      phone: "Qo'ng'iroq qilinadigan raqam", phoneHint: "Bo'sh qoldirsangiz, hisobingizdagi raqam ko'rinadi",
    },
    noun: (type: PropertyType, rooms: number) => (rooms ? `${rooms} xonali ${{ apartment: 'kvartira', house: 'hovli', land: 'yer', commercial: 'bino' }[type]}` : { apartment: 'Kvartira', house: 'Hovli', land: 'Yer', commercial: 'Tijorat binosi' }[type]),
    map: { label: 'Xaritadagi joyi', first: "Avval hududni tanlang, xarita o'sha yerni ko'rsatadi.", unset: 'Belgi hozircha tanlangan hudud markazida turibdi. Xaritani bosing yoki belgini uy turgan joyga suring.', set: 'Joyi belgilandi. Uy xaritada shu nuqtada chiqadi.', clear: 'Belgini olib tashlash' },
    photos: {
      add: "Surat qo'shish", drop: 'Yoki suratlarni shu yerga olib kelib tashlang.', hint: "JPEG, PNG, WebP yoki AVIF, har biri 12 MB gacha, ko'pi bilan 20 ta. Birinchi surat muqova bo'ladi.",
      cover: 'Muqova', wait: 'Navbatda', up: 'Yuklanmoqda', one: (n: number) => `${n}-surat`, left: 'Oldinroqqa surish', right: 'Keyinroqqa surish', remove: "Suratni o'chirish",
      moved: (n: number) => `Surat endi ${n}-o'rinda`, failed: (n: number) => `${n}-surat yuklanmadi`, tooMany: "20 tadan ortiq surat qo'shib bo'lmaydi",
      err: { network: 'Aloqa uzildi', size: '12 MB dan katta', photo: "Bu faylni o'qib bo'lmadi", other: 'Yuklanmadi' },
      uploading: "Suratlar yuklanib bo'lgach yuborishingiz mumkin.", broken: "Yuklanmagan surat bor: qayta urining yoki uni o'chiring.",
    },
    err: {
      regionId: 'Hududni tanlang', districtId: 'Bu tuman tanlangan hududda emas', price: 'Narxni yozing', title: 'Kamida 5 ta belgi yozing', photos: "Kamida bitta surat qo'shing", area: "Maydon noto'g'ri yozilgan",
      rooms: '1 dan 50 gacha son yozing', floor: "Qavat binodagi qavatlar sonidan katta bo'lmasin", floors: '1 dan 100 gacha son yozing',
      summary: "Ba'zi joylar to'ldirilmagan yoki noto'g'ri. Har birining yonida izoh bor.",
    },
    side: {
      preview: "Qidiruvda shunday ko'rinadi", noTitle: 'Sarlavha hali yozilmagan', noPrice: 'Narx hali yozilmagan', need: 'Shart', nice: 'Tavsiya etiladi', done: 'tayyor', todo: "to'ldirilmagan",
      place: 'Hudud', price: 'Narx', photo: 'Bitta surat', title: 'Sarlavha', pin: 'Xaritadagi joyi', area: 'Maydoni', photos5: "5 ta yoki ko'proq surat", text: 'Batafsil tavsif',
      send: 'Tekshiruvga yuborish', draft: 'Qoralama saqlash', save: "O'zgarishlarni saqlash", note: "Tekshiruvdan o'tgach, e'lon 30 kun ko'rinib turadi.", keep: "Yozganlaringiz shu brauzerda o'zi saqlanib boradi.", same: "Hali hech narsa o'zgarmadi.",
    },
    toast: { sent: "E'lon tekshiruvga yuborildi", drafted: 'Qoralama saqlandi', saved: "O'zgarishlar saqlandi", archive: "E'lon arxivga olindi", renew: 'Muddat uzaytirildi', delete: "E'lon o'chirildi" },
    limit: { title: "E'lonlar soni chegaraga yetdi", text: "Bir vaqtda joylash mumkin bo'lgan hamma o'rin band. Keraksiz e'lonni arxivlang yoki ko'proq o'rin beradigan tarifga o'ting. Yangi e'lonni hozircha qoralama qilib saqlash ham mumkin.", plans: "Tariflarni ko'rish", mine: "E'lonlarimni ochish" },
    mine: {
      title: "E'lonlarim", tabs: "E'lonlar holati", views: (n: number, text: string) => `${text} marta ko'rilgan`, until: (d: string) => `${gacha(d)} ko'rinadi`, ended: (d: string) => `Muddati tugagan: ${d}`, vip: (d: string) => `VIP ${gacha(d)}`, top: (d: string) => `TOP ${gacha(d)}`,
      reason: 'Rad etish sababi', empty: "Hali e'loningiz yo'q", emptyHint: "Birinchi e'lon taxminan uch daqiqada tayyor bo'ladi. Bir vaqtda beshtagacha e'lon bepul.", none: "Bu bo'limda e'lon yo'q", noneHint: "Boshqa holatdagi e'lonlaringiz joyida turibdi.", showAll: "Hamma e'lonlarim",
      promote: "Ko'tarish", publish: 'Tekshiruvga yuborish', again: 'Qayta joylash', renew: 'Muddatni uzaytirish', archive: 'Arxivlash',
      deleteTitle: "E'lonni o'chirasizmi?", deleteText: (title: string) => `"${title}" suratlari bilan birga butunlay o'chadi, uni qaytarib bo'lmaydi.`, deleteHint: "Uyni vaqtincha yashirmoqchi bo'lsangiz, arxivlash yetarli.",
    },
    promo: {
      title: "E'lonni ko'tarish", back: "E'lonlarimga qaytish", balance: (s: string) => `Balansda ${s}`, topUp: "Balansni to'ldirish",
      name: { vip: 'VIP: yorqinroq deraza', top: 'TOP: qidiruvda yuqorida', bump: 'Yangilash: yana birinchi' },
      text: {
        vip: (d: number) => `${d} kun davomida suratda VIP belgisi turadi. Uy bosh sahifadagi ajratilganlar qatoriga tushadi va fasadda yorqinroq yonadi. Qidiruvdagi o'rni o'zgarmaydi.`,
        top: (d: number) => `${d} kun davomida mos qidiruvlarda oddiy e'lonlardan yuqorida turadi, odam qaysi tartibni tanlashidan qat'i nazar. Suratda TOP belgisi chiqadi.`,
        bump: (_: number) => "E'lon hozirgina qo'shilgandek bo'ladi va yangilari orasida birinchi chiqadi. Bu bir martalik: boshqalar e'lon bergan sari u yana pastga tushadi.",
      },
      days: (d: number) => `${d} kunga`, once: 'bir marta', buy: 'Sotib olish', credit: "Tarifdagi bepul VIP'ni ishlatish", active: (d: string) => `${gacha(d)} yoqilgan. Yana olsangiz, muddat ustiga qo'shiladi.`, short: (s: string) => `Yana ${s} kerak`,
      pays: (p: string, rest: string) => `Balansdan ${p} yechiladi, ${rest} qoladi.`, usesCredit: "Tarifingizdagi bepul VIP'lardan bittasi ishlatiladi, balans o'zgarmaydi.",
      done: "Tayyor, e'lon ko'tarildi", noCredit: "Tarifdagi bepul VIP'lar tugagan. Balansdan olishingiz mumkin.", off: "Bu e'lon hozir qidiruvda emas", offHint: "Faqat e'londa turgan uyni ko'tarish mumkin. Avval uni joylang va tekshiruvdan o'tishini kuting.",
    },
    people: {
      title: 'Qiziqqanlar', lead: "E'loningizdagi raqamni ochgan, uni saqlagan yoki sizga yozgan odamlar. Yozganlarga javob bera olasiz, qolganlari xohlasa o'zi qo'ng'iroq qiladi yoki yozadi.",
      kind: { phone: 'raqamingizni ochdi', favorite: "e'lonni saqlab qo'ydi", message: 'sizga yozdi' }, reply: 'Suhbatni ochish',
      empty: "Hozircha hech kim ko'rinmadi", emptyHint: "Kimdir raqamingizni ochsa, e'lonni saqlasa yoki yozsa, shu yerda chiqadi. Ko'proq surat va aniq narx bunga yordam beradi.", toMine: "E'lonlarimni ochish",
    },
  },
  ru: {
    post: { title: 'Новое объявление', lead: 'Обязательны регион, цена, заголовок и хотя бы одно фото. Если заполнить остальное, вопросов будет меньше и они будут точнее.' },
    edit: {
      title: 'Изменить объявление', reason: 'Причина отказа',
      lead: {
        draft: 'Черновик видите только вы. Когда всё готово, отправьте его на проверку.', pending: 'Объявление сейчас проверяется. Ваши правки войдут в эту же проверку.',
        active: 'Если изменить только цену, объявление останется на месте. После других правок его проверят заново, и на это время оно пропадёт из поиска.',
        rejected: 'Исправьте причину и сохраните, объявление снова уйдёт на проверку.', archived: 'Объявление в архиве. После сохранения опубликуйте его заново на странице «Мои объявления».',
      },
    },
    restored: 'Мы восстановили то, что вы писали раньше.', clear: 'Очистить всё', clearText: 'Всё, что вы написали в форме, и добавленные фото исчезнут.',
    section: { deal: 'Что вы хотите сделать?', place: 'Где находится?', facts: 'Параметры', price: 'Сколько стоит?', photos: 'Фотографии', text: 'Заголовок и описание', contact: 'Контакты' },
    deal: { sale: 'Продаю', rent: 'Сдаю', daily: 'Сдаю посуточно' },
    f: {
      deal: 'Вид сделки', type: 'Тип недвижимости', region: 'Регион', district: 'Район или город', choose: 'Выберите', address: 'Улица или ориентир', addressHint: 'Номер дома не обязателен, хватит известного ориентира',
      area: 'Площадь', sotix: (n: string) => `${n} сот.`, rooms: 'Комнат', floor: 'Этаж', floors: 'Этажей в здании', storeys: 'Этажей в доме', condition: 'Ремонт', noCondition: 'Не указано', amenities: 'Что есть',
      price: { sale: 'Цена', rent: 'Цена за месяц', daily: 'Цена за сутки' }, currency: 'Валюта', mortgage: 'Можно купить в ипотеку', byOwner: 'Я владелец, а не посредник',
      title: 'Заголовок', suggestion: 'Готовый вариант', use: 'Вставить', description: 'Описание', descriptionHint: 'Документы, дорога, школа, соседи, причина продажи: об этом спрашивают в первую очередь.',
      phone: 'Номер для звонков', phoneHint: 'Если оставить пустым, покажем номер из вашего аккаунта',
    },
    noun: (type: PropertyType, rooms: number) => (rooms ? `${rooms}-${{ apartment: 'комнатная квартира', house: 'комнатный дом', land: 'комнатный участок', commercial: 'комнатное помещение' }[type]}` : { apartment: 'Квартира', house: 'Дом', land: 'Участок', commercial: 'Коммерческое помещение' }[type]),
    map: { label: 'Место на карте', first: 'Сначала выберите регион, и карта покажет это место.', unset: 'Метка пока стоит в центре выбранного места. Нажмите на карту или перетащите метку туда, где находится дом.', set: 'Место отмечено. На карте дом появится в этой точке.', clear: 'Убрать метку' },
    photos: {
      add: 'Добавить фото', drop: 'Или перетащите снимки сюда.', hint: 'JPEG, PNG, WebP или AVIF, до 12 МБ каждый, не больше 20. Первое фото станет обложкой.',
      cover: 'Обложка', wait: 'В очереди', up: 'Загружается', one: (n: number) => `Фото ${n}`, left: 'Сдвинуть ближе к началу', right: 'Сдвинуть ближе к концу', remove: 'Удалить фото',
      moved: (n: number) => `Теперь фото на ${n}-м месте`, failed: (n: number) => `Фото ${n} не загрузилось`, tooMany: 'Больше 20 фотографий добавить нельзя',
      err: { network: 'Соединение прервалось', size: 'Больше 12 МБ', photo: 'Файл не читается', other: 'Не загрузилось' },
      uploading: 'Отправить можно будет, когда загрузятся все фото.', broken: 'Есть незагруженное фото: повторите загрузку или удалите его.',
    },
    err: {
      regionId: 'Выберите регион', districtId: 'Этот район не входит в выбранный регион', price: 'Укажите цену', title: 'Напишите хотя бы 5 символов', photos: 'Добавьте хотя бы одно фото', area: 'Проверьте площадь',
      rooms: 'Укажите число от 1 до 50', floor: 'Этаж не может быть выше, чем этажей в здании', floors: 'Укажите число от 1 до 100',
      summary: 'Некоторые поля пустые или заполнены неверно. Рядом с каждым есть пояснение.',
    },
    side: {
      preview: 'Так это выглядит в поиске', noTitle: 'Заголовка пока нет', noPrice: 'Цена пока не указана', need: 'Обязательно', nice: 'Желательно', done: 'готово', todo: 'не заполнено',
      place: 'Регион', price: 'Цена', photo: 'Одно фото', title: 'Заголовок', pin: 'Место на карте', area: 'Площадь', photos5: '5 фото и больше', text: 'Подробное описание',
      send: 'Отправить на проверку', draft: 'Сохранить черновик', save: 'Сохранить изменения', note: 'После проверки объявление будет видно 30 дней.', keep: 'Всё, что вы пишете, само сохраняется в этом браузере.', same: 'Вы пока ничего не изменили.',
    },
    toast: { sent: 'Объявление отправлено на проверку', drafted: 'Черновик сохранён', saved: 'Изменения сохранены', archive: 'Объявление в архиве', renew: 'Срок продлён', delete: 'Объявление удалено' },
    limit: { title: 'Достигнут лимит объявлений', text: 'Все места для одновременного размещения заняты. Отправьте ненужное объявление в архив или перейдите на тариф, где мест больше. Новое объявление можно пока сохранить как черновик.', plans: 'Посмотреть тарифы', mine: 'Мои объявления' },
    mine: {
      title: 'Мои объявления', tabs: 'Состояние объявлений', views: (n: number, text: string) => `${text} ${nOf(n, 'просмотр', 'просмотра', 'просмотров')}`, until: (d: string) => `Видно до ${d}`, ended: (d: string) => `Срок истёк ${d}`, vip: (d: string) => `VIP до ${d}`, top: (d: string) => `TOP до ${d}`,
      reason: 'Причина отказа', empty: 'У вас пока нет объявлений', emptyHint: 'Первое объявление занимает около трёх минут. До пяти объявлений одновременно можно разместить бесплатно.', none: 'Здесь объявлений нет', noneHint: 'Объявления в других состояниях на месте.', showAll: 'Все мои объявления',
      promote: 'Продвинуть', publish: 'Отправить на проверку', again: 'Опубликовать снова', renew: 'Продлить срок', archive: 'В архив',
      deleteTitle: 'Удалить объявление?', deleteText: (title: string) => `«${title}» исчезнет вместе с фотографиями, и вернуть его будет нельзя.`, deleteHint: 'Если нужно скрыть дом на время, достаточно отправить объявление в архив.',
    },
    promo: {
      title: 'Продвинуть объявление', back: 'К моим объявлениям', balance: (s: string) => `На балансе ${s}`, topUp: 'Пополнить баланс',
      name: { vip: 'VIP: окно ярче', top: 'TOP: выше в поиске', bump: 'Обновление: снова первое' },
      text: {
        vip: (d: number) => `${days(d)} на фото стоит отметка VIP. Дом попадает в ряд выделенных на главной странице и ярче светится на фасаде. Место в поиске не меняется.`,
        top: (d: number) => `${days(d)} объявление стоит выше обычных во всех подходящих запросах, какую бы сортировку ни выбрали. На фото появляется отметка TOP.`,
        bump: (_: number) => 'Объявление становится как будто только что добавленным и выходит первым среди новых. Это разовое действие: с новыми объявлениями оно снова опускается.',
      },
      days: (d: number) => `на ${days(d)}`, once: 'один раз', buy: 'Купить', credit: 'Взять бесплатный VIP из тарифа', active: (d: string) => `Сейчас действует до ${d}. При новой покупке срок прибавится.`, short: (s: string) => `Не хватает ${s}`,
      pays: (p: string, rest: string) => `С баланса спишется ${p}, останется ${rest}.`, usesCredit: 'Будет использован один бесплатный VIP из вашего тарифа, баланс не изменится.',
      done: 'Готово, продвижение включено', noCredit: 'Бесплатные VIP в тарифе закончились. Можно оплатить с баланса.', off: 'Этого объявления сейчас нет в поиске', offHint: 'Продвигать можно только опубликованное объявление. Сначала разместите его и дождитесь проверки.',
    },
    people: {
      title: 'Кто интересовался', lead: 'Люди, которые открыли ваш номер, сохранили объявление или написали вам. Написавшим можно ответить, остальные, если захотят, позвонят или напишут сами.',
      kind: { phone: 'просмотр номера', favorite: 'объявление в избранном', message: 'есть сообщение' }, reply: 'Открыть переписку',
      empty: 'Пока никого нет', emptyHint: 'Когда кто-то откроет ваш номер, сохранит объявление или напишет, он появится здесь. Помогают точная цена и больше фотографий.', toMine: 'Мои объявления',
    },
  },
  en: {
    post: { title: 'List a home', lead: 'Region, price, title and one photo are required. Fill in the rest and people will have fewer, more precise questions.' },
    edit: {
      title: 'Edit listing', reason: 'Why it was rejected',
      lead: {
        draft: 'Only you can see a draft. Send it for review when it is ready.', pending: 'This listing is being reviewed now. Your changes will be part of the same review.',
        active: 'If you change only the price, the listing stays up. Any other change sends it back for review, and it leaves search until that is done.',
        rejected: 'Fix the problem and save. The listing will go back for review.', archived: 'This listing is archived. After saving, publish it again from your listings page.',
      },
    },
    restored: 'We restored what you wrote earlier.', clear: 'Clear everything', clearText: 'Everything you wrote in this form and the photos you added will be removed.',
    section: { deal: 'What would you like to do?', place: 'Where is it?', facts: 'Details', price: 'What is the price?', photos: 'Photos', text: 'Title and description', contact: 'Contact' },
    deal: { sale: 'Sell', rent: 'Rent out', daily: 'Rent by the day' },
    f: {
      deal: 'Deal', type: 'Property type', region: 'Region', district: 'District or city', choose: 'Choose', address: 'Street or landmark', addressHint: 'No house number needed, a known landmark is enough',
      area: 'Area', sotix: (n: string) => `${n} sotix`, rooms: 'Rooms', floor: 'Floor', floors: 'Floors in the building', storeys: 'Floors in the house', condition: 'Renovation', noCondition: 'Not stated', amenities: 'What it has',
      price: { sale: 'Price', rent: 'Price per month', daily: 'Price per day' }, currency: 'Currency', mortgage: 'Can be bought with a mortgage', byOwner: 'I own this home, I am not an agent',
      title: 'Title', suggestion: 'Suggested', use: 'Use this', description: 'Description', descriptionHint: 'Documents, access road, school, neighbours, why you are selling: people ask about these first.',
      phone: 'Number to call', phoneHint: 'Leave it empty to show the number from your account',
    },
    noun: (type: PropertyType, rooms: number) => (rooms ? `${rooms}-room ${{ apartment: 'apartment', house: 'house', land: 'plot', commercial: 'commercial space' }[type]}` : { apartment: 'Apartment', house: 'House', land: 'Land plot', commercial: 'Commercial space' }[type]),
    map: { label: 'Place on the map', first: 'Choose a region first and the map will show it.', unset: 'The pin is at the centre of the chosen area for now. Click the map or drag the pin to where the home is.', set: 'Place marked. The home will appear at this point on the map.', clear: 'Remove the pin' },
    photos: {
      add: 'Add photos', drop: 'Or drop the pictures here.', hint: 'JPEG, PNG, WebP or AVIF, up to 12 MB each, 20 at most. The first photo is the cover.',
      cover: 'Cover', wait: 'Waiting', up: 'Uploading', one: (n: number) => `Photo ${n}`, left: 'Move earlier', right: 'Move later', remove: 'Delete photo',
      moved: (n: number) => `The photo is now in position ${n}`, failed: (n: number) => `Photo ${n} was not uploaded`, tooMany: 'You can add up to 20 photos',
      err: { network: 'Connection lost', size: 'Larger than 12 MB', photo: 'This file cannot be read', other: 'Not uploaded' },
      uploading: 'You can send the listing once the photos finish uploading.', broken: 'A photo was not uploaded: try again or delete it.',
    },
    err: {
      regionId: 'Choose a region', districtId: 'This district is not in the chosen region', price: 'Enter a price', title: 'Write at least 5 characters', photos: 'Add at least one photo', area: 'Check the area',
      rooms: 'Enter a number from 1 to 50', floor: 'The floor cannot be higher than the number of floors in the building', floors: 'Enter a number from 1 to 100',
      summary: 'Some fields are empty or not valid. Each one has a note next to it.',
    },
    side: {
      preview: 'How it looks in search', noTitle: 'No title yet', noPrice: 'No price yet', need: 'Required', nice: 'Recommended', done: 'done', todo: 'not filled in',
      place: 'Region', price: 'Price', photo: 'One photo', title: 'Title', pin: 'Place on the map', area: 'Area', photos5: '5 photos or more', text: 'Detailed description',
      send: 'Send for review', draft: 'Save draft', save: 'Save changes', note: 'After review the listing stays up for 30 days.', keep: 'What you write is kept in this browser as you go.', same: 'You have not changed anything yet.',
    },
    toast: { sent: 'Listing sent for review', drafted: 'Draft saved', saved: 'Changes saved', archive: 'Listing archived', renew: 'Listing extended', delete: 'Listing deleted' },
    limit: { title: 'You have reached your listing limit', text: 'All the listings you can have at once are in use. Archive one you no longer need or move to a plan with more room. You can save the new one as a draft for now.', plans: 'See plans', mine: 'My listings' },
    mine: {
      title: 'My listings', tabs: 'Listing status', views: (n: number, text: string) => `${text} ${n === 1 ? 'view' : 'views'}`, until: (d: string) => `Live until ${d}`, ended: (d: string) => `Expired on ${d}`, vip: (d: string) => `VIP until ${d}`, top: (d: string) => `TOP until ${d}`,
      reason: 'Why it was rejected', empty: 'You have no listings yet', emptyHint: 'The first one takes about three minutes. Up to five listings at a time are free.', none: 'No listings here', noneHint: 'Your listings in other states are still in place.', showAll: 'All my listings',
      promote: 'Promote', publish: 'Send for review', again: 'Publish again', renew: 'Extend', archive: 'Archive',
      deleteTitle: 'Delete this listing?', deleteText: (title: string) => `“${title}” and its photos will be gone for good. This cannot be undone.`, deleteHint: 'To hide the home for a while, archiving is enough.',
    },
    promo: {
      title: 'Promote listing', back: 'Back to my listings', balance: (s: string) => `Balance: ${s}`, topUp: 'Top up balance',
      name: { vip: 'VIP: a brighter window', top: 'TOP: higher in search', bump: 'Refresh: first again' },
      text: {
        vip: (d: number) => `For ${d} ${d === 1 ? 'day' : 'days'} the photo carries a VIP mark. The home joins the highlighted row on the home page and glows brighter on the facade. Its place in search does not change.`,
        top: (d: number) => `For ${d} ${d === 1 ? 'day' : 'days'} it stands above ordinary listings in every matching search, whichever order people choose. The photo carries a TOP mark.`,
        bump: (_: number) => 'The listing counts as just added and comes first among the newest. This happens once: as others post, it moves down again.',
      },
      days: (d: number) => `for ${d} ${d === 1 ? 'day' : 'days'}`, once: 'one time', buy: 'Buy', credit: 'Use a free VIP from your plan', active: (d: string) => `On until ${d}. Buying again extends it.`, short: (s: string) => `${s} more needed`,
      pays: (p: string, rest: string) => `${p} will be taken from your balance, leaving ${rest}.`, usesCredit: 'This uses one of the free VIPs in your plan. Your balance stays the same.',
      done: 'Done, the promotion is on', noCredit: 'You have used all the free VIPs in your plan. You can pay from your balance.', off: 'This listing is not in search right now', offHint: 'Only a live listing can be promoted. Publish it first and wait for the review.',
    },
    people: {
      title: 'Interested people', lead: 'People who opened your number, saved the listing or wrote to you. You can reply to those who wrote; the others may call or write on their own.',
      kind: { phone: 'opened your number', favorite: 'saved the listing', message: 'wrote to you' }, reply: 'Open the chat',
      empty: 'Nobody yet', emptyHint: 'When someone opens your number, saves the listing or writes to you, they appear here. An exact price and more photos help.', toMine: 'My listings',
    },
  },
});
