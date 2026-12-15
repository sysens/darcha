import { num } from '@/lib/format';
import { dict } from './index';

export const listing = dict({
  uz: {
    gallery: { open: (n: number) => (n === 1 ? 'Suratni kattalashtirish' : `Hamma suratlar: ${n}`), photo: (i: number, n: number) => `${n} ta suratdan ${i}-chisi`, title: 'Suratlar', prev: 'Oldingi surat', next: 'Keyingi surat', none: "Sotuvchi hali surat qo'ymagan" },
    facts: { title: "Asosiy ma'lumot", deal: 'Bitim', type: 'Turi', rooms: 'Xonalar soni', area: 'Maydoni', floor: 'Qavati', floors: 'Bino qavatlari', condition: "Ta'miri", published: "E'lon qilingan", views: "Ko'rilgan", viewsN: (n: number) => `${num(n)} marta`, id: "E'lon raqami" },
    amenities: 'Nimalari bor', description: 'Tavsif', noDescription: "Sotuvchi tavsif yozmagan. Kerakli narsani xabar orqali so'rang.",
    place: 'Joylashuvi', noPin: "Aniq nuqta xaritada belgilanmagan. Manzilni sotuvchidan so'rang.", around: (place: string) => `${place}: boshqa e'lonlar`,
    monthly: {
      title: "Ipotekaga olinsa", about: (sum: string) => `Oyiga taxminan ${sum}`,
      note: "30% boshlang'ich to'lov, 15 yillik muddat va yillik 18% bilan hisoblangan. Aniq shartni bank aytadi.", open: "O'z shartlarim bilan hisoblash",
    },
    seller: { title: 'Sotuvchi', owner: 'Uy egasi', agent: 'Rieltor', noRating: "Hali baho olmagan", all: "Sotuvchining sahifasi" },
    contact: {
      phone: "Raqamni ko'rsatish", phoneShort: 'Raqami', write: 'Xabar yozish', writeShort: 'Yozish', call: (p: string) => `Qo'ng'iroq qilish: ${p}`,
      title: 'Sotuvchiga xabar', body: 'Xabar', draft: "Assalomu alaykum! E'loningiz hali amaldami? Qachon kelib ko'rsa bo'ladi?", hint: "Javob Darchadagi xabarlaringizga keladi. Raqamingiz sotuvchiga ko'rinmaydi.",
    },
    report: {
      open: 'Shikoyat qilish', title: "E'londa nima noto'g'ri?", reason: 'Sabab', body: 'Izoh', bodyHint: 'Nima ko\'rganingizni qisqa yozing', optional: 'ixtiyoriy',
      reasons: { fake: "Bunday uy yo'q", sold: 'Allaqachon sotilgan yoki berilgan', price: "Narxi noto'g'ri", photos: 'Suratlari boshqa uyniki', duplicate: 'Takroriy e\'lon', other: 'Boshqa sabab' },
      done: "Rahmat. E'lonni tekshirib chiqamiz",
    },
    manage: {
      mine: "Bu sizning e'loningiz", admin: "Boshqaruvchi ko'rinishi", reason: 'Rad etish sababi', edit: 'Tahrirlash', promote: "E'lonni ko'tarish",
      draft: "Qoralama faqat sizga ko'rinadi.", pending: "E'lon tekshirilyapti. Tasdiqlangach hammaga ko'rinadi.", active: "E'lon hammaga ko'rinib turibdi.",
      rejected: "Kamchilikni tuzating, e'lon yana tekshiruvga ketadi.", archived: "E'lon yopilgan, boshqalar uni ko'rmaydi.",
    },
    similar: "O'xshash e'lonlar", similarAll: "Hammasini ko'rish",
  },
  ru: {
    gallery: { open: (n: number) => (n === 1 ? 'Увеличить фото' : `Все фото: ${n}`), photo: (i: number, n: number) => `Фото ${i} из ${n}`, title: 'Фотографии', prev: 'Предыдущее фото', next: 'Следующее фото', none: 'Продавец пока не добавил фото' },
    facts: { title: 'Главное', deal: 'Сделка', type: 'Тип', rooms: 'Комнаты', area: 'Площадь', floor: 'Этаж', floors: 'Этажей в доме', condition: 'Ремонт', published: 'Опубликовано', views: 'Просмотры', viewsN: (n: number) => num(n), id: 'Номер объявления' },
    amenities: 'Что есть', description: 'Описание', noDescription: 'Продавец не добавил описание. Спросите о нужном в сообщении.',
    place: 'Расположение', noPin: 'Точка на карте не отмечена. Уточните адрес у продавца.', around: (place: string) => `${place}: другие объявления`,
    monthly: {
      title: 'Если брать в ипотеку', about: (sum: string) => `Примерно ${sum} в месяц`,
      note: 'При первом взносе 30%, сроке 15 лет и ставке 18% годовых. Точные условия назовёт банк.', open: 'Посчитать со своими условиями',
    },
    seller: { title: 'Продавец', owner: 'Владелец', agent: 'Риелтор', noRating: 'Оценок пока нет', all: 'Страница продавца' },
    contact: {
      phone: 'Показать номер', phoneShort: 'Телефон', write: 'Написать сообщение', writeShort: 'Написать', call: (p: string) => `Позвонить: ${p}`,
      title: 'Сообщение продавцу', body: 'Сообщение', draft: 'Здравствуйте! Объявление ещё актуально? Когда можно посмотреть?', hint: 'Ответ придёт в ваши сообщения на Darcha. Ваш номер продавец не увидит.',
    },
    report: {
      open: 'Пожаловаться', title: 'Что не так с объявлением?', reason: 'Причина', body: 'Комментарий', bodyHint: 'Коротко опишите, что вы заметили', optional: 'необязательно',
      reasons: { fake: 'Такого жилья нет', sold: 'Уже продано или сдано', price: 'Цена указана неверно', photos: 'Фото другого жилья', duplicate: 'Повторное объявление', other: 'Другая причина' },
      done: 'Спасибо. Мы проверим объявление',
    },
    manage: {
      mine: 'Это ваше объявление', admin: 'Вид для администратора', reason: 'Причина отказа', edit: 'Изменить', promote: 'Продвинуть',
      draft: 'Черновик видите только вы.', pending: 'Объявление на проверке. После одобрения его увидят все.', active: 'Объявление видят все.',
      rejected: 'Исправьте замечание, и объявление снова уйдёт на проверку.', archived: 'Объявление закрыто, другие его не видят.',
    },
    similar: 'Похожие объявления', similarAll: 'Смотреть все',
  },
  en: {
    gallery: { open: (n: number) => (n === 1 ? 'Enlarge the photo' : `All ${n} photos`), photo: (i: number, n: number) => `Photo ${i} of ${n}`, title: 'Photos', prev: 'Previous photo', next: 'Next photo', none: 'The seller has not added photos yet' },
    facts: { title: 'Key facts', deal: 'Deal', type: 'Type', rooms: 'Rooms', area: 'Area', floor: 'Floor', floors: 'Floors in the building', condition: 'Condition', published: 'Listed', views: 'Views', viewsN: (n: number) => num(n), id: 'Listing number' },
    amenities: 'What it has', description: 'Description', noDescription: 'The seller left no description. Ask what you need in a message.',
    place: 'Location', noPin: 'The exact spot is not marked on the map. Ask the seller for the address.', around: (place: string) => `${place}: more listings`,
    monthly: {
      title: 'With a mortgage', about: (sum: string) => `About ${sum} a month`,
      note: 'Based on 30% down, a 15-year term and 18% a year. The bank will give you the exact terms.', open: 'Work it out with my own terms',
    },
    seller: { title: 'Seller', owner: 'Owner', agent: 'Agent', noRating: 'No ratings yet', all: 'Seller’s page' },
    contact: {
      phone: 'Show phone number', phoneShort: 'Phone', write: 'Write a message', writeShort: 'Message', call: (p: string) => `Call ${p}`,
      title: 'Message the seller', body: 'Message', draft: 'Hello! Is your listing still available? When could I come and see it?', hint: 'The reply will arrive in your Darcha messages. The seller will not see your number.',
    },
    report: {
      open: 'Report', title: 'What is wrong with this listing?', reason: 'Reason', body: 'Comment', bodyHint: 'Briefly describe what you noticed', optional: 'optional',
      reasons: { fake: 'This home does not exist', sold: 'Already sold or rented', price: 'The price is wrong', photos: 'Photos of another home', duplicate: 'Duplicate listing', other: 'Something else' },
      done: 'Thank you. We will check the listing',
    },
    manage: {
      mine: 'This is your listing', admin: 'Administrator view', reason: 'Why it was rejected', edit: 'Edit', promote: 'Promote',
      draft: 'Only you can see this draft.', pending: 'The listing is in review. Everyone will see it once it is approved.', active: 'Everyone can see this listing.',
      rejected: 'Fix the problem and the listing will go back to review.', archived: 'The listing is closed and others cannot see it.',
    },
    similar: 'Similar listings', similarAll: 'See all',
  },
});
