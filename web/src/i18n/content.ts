import { dict } from './index';

// PURE belgisi: klient komponenti bitta lug'atni olsa, yordam va shartlar matni unga qo'shilib ketmaydi.

export const lead = /*#__PURE__*/ dict({
  uz: {
    name: 'Ismingiz', phone: 'Telefon raqamingiz', optional: 'ixtiyoriy',
    consent: "Ismim va raqamim shu ariza bo'yicha men bilan bog'lanish uchun ishlatilishiga roziman.", consentMore: "Ma'lumotlar qanday saqlanadi", consentError: "Bu roziliksiz sizga qo'ng'iroq qila olmaymiz",
    share: "Arizam 30 kun davomida Darchadagi rieltorlarga ham ko'rinsin. Ular o'zlari qo'ng'iroq qilishi mumkin.",
    tooMany: "Bir soatda 5 tagacha ariza yuborish mumkin. Keyinroq qayta urinib ko'ring.",
    sent: 'Ariza qabul qilindi', sentTo: (phone: string) => `Bog'lanish uchun raqam: ${phone}. Raqam xato bo'lsa, yangi ariza yuboring.`,
    shared: "Rieltorlar ham 30 kun ichida qo'ng'iroq qilishi mumkin. Keyin ariza ularga ko'rinmay qoladi.", again: 'Yangi ariza',
  },
  ru: {
    name: 'Ваше имя', phone: 'Ваш телефон', optional: 'необязательно',
    consent: 'Разрешаю использовать моё имя и номер, чтобы связаться со мной по этой заявке.', consentMore: 'Как хранятся данные', consentError: 'Без этого согласия мы не сможем вам позвонить',
    share: 'Показать мою заявку риелторам Darcha на 30 дней. Они смогут позвонить мне сами.',
    tooMany: 'За час можно отправить не больше 5 заявок. Попробуйте позже.',
    sent: 'Заявка принята', sentTo: (phone: string) => `Номер для связи: ${phone}. Если в нём ошибка, отправьте новую заявку.`,
    shared: 'В течение 30 дней могут позвонить и риелторы. Потом заявка перестанет быть им видна.', again: 'Новая заявка',
  },
  en: {
    name: 'Your name', phone: 'Your phone number', optional: 'optional',
    consent: 'I agree that my name and number may be used to contact me about this request.', consentMore: 'How we keep your data', consentError: 'Without this consent we cannot contact you',
    share: 'Also show my request to agents on Darcha for 30 days. They may call me themselves.',
    tooMany: 'You can send up to 5 requests an hour. Please try again later.',
    sent: 'We have your request', sentTo: (phone: string) => `Number for contact: ${phone}. If it is wrong, send a new request.`,
    shared: 'Agents may also call you during the next 30 days. After that they can no longer see the request.', again: 'New request',
  },
});

export const mortgage = /*#__PURE__*/ dict({
  uz: {
    title: 'Ipoteka kalkulyatori', description: "Uy narxi, boshlang'ich to'lov, muddat va foizni kiriting: oylik to'lov va yillar bo'yicha taqsimot chiqadi.",
    lead: "Raqamlarni o'zgartiring, hisob darrov yangilanadi. Foizni bankingiz aytgan shartdan oling.",
    downIs: (sum: string) => `Bu ${sum}`, rateHint: "Darcha bank foizlarini yozmaydi: ular tez o'zgaradi. Bank aytgan foizni kiriting.",
    total: 'Bankka jami qaytariladi', principal: 'Asosiy qarz',
    breakdown: "Yillar bo'yicha taqsimot", caption: "Summalar million so'mda. Har oy bir xil to'lanadi, lekin boshida foiz ulushi kattaroq bo'ladi.", year: 'Yil', interestCol: 'Foiz', principalCol: 'Qarz', left: 'Qoldiq',
    note: "Taxminiy hisob: sug'urta, baholash va bank komissiyasi kirmagan.",
    formTitle: 'Ariza qoldiring', formLead: "Yuqoridagi hisob arizaga qo'shiladi. Darcha bank emas: kredit berish va foizni bank hal qiladi.",
    attached: (cost: string, down: number, years: string, rate: string) => `Uy narxi ${cost}, boshlang'ich to'lov ${down}%, muddat ${years}, foiz ${rate}%`,
    terms: (years: string, rate: string) => `Muddat: ${years}. Foiz: ${rate}%.`,
    comment: "Qo'shimcha", commentHint: 'Masalan: daromad turi, qaysi bank bilan ishlagansiz, qachon gaplashish qulay',
    submit: 'Arizani yuborish',
    next: ["Darcha xodimi arizani o'qib, siz bilan bog'lanishga harakat qiladi.", "Uy narxi, boshlang'ich to'lov va muddatni birga aniqlashtirasiz.", "Qaysi bankka murojaat qilishni o'zingiz tanlaysiz. Arizangiz roziligingizsiz hech qaysi bankka berilmaydi."],
  },
  ru: {
    title: 'Ипотечный калькулятор', description: 'Введите цену жилья, первый взнос, срок и ставку: увидите платёж в месяц и разбивку по годам.',
    lead: 'Меняйте цифры, расчёт обновляется сразу. Ставку возьмите из условий своего банка.',
    downIs: (sum: string) => `Это ${sum}`, rateHint: 'Darcha не публикует ставки банков: они быстро меняются. Введите ту, которую назвал банк.',
    total: 'Всего вернёте банку', principal: 'Основной долг',
    breakdown: 'Разбивка по годам', caption: 'Суммы в миллионах сумов. Платёж каждый месяц одинаковый, но в начале доля процентов больше.', year: 'Год', interestCol: 'Проценты', principalCol: 'Долг', left: 'Остаток',
    note: 'Расчёт приблизительный: без страховки, оценки и комиссий банка.',
    formTitle: 'Оставьте заявку', formLead: 'Расчёт выше приложится к заявке. Darcha не банк: выдать ли кредит и под какую ставку, решает банк.',
    attached: (cost: string, down: number, years: string, rate: string) => `Цена жилья ${cost}, первый взнос ${down}%, срок ${years}, ставка ${rate}%`,
    terms: (years: string, rate: string) => `Срок: ${years}. Ставка: ${rate}%.`,
    comment: 'Дополнительно', commentHint: 'Например: вид дохода, с каким банком уже работали, когда удобно говорить',
    submit: 'Отправить заявку',
    next: ['Сотрудник Darcha прочитает заявку и постарается с вами связаться.', 'Вместе уточните цену, первый взнос и срок.', 'В какой банк обращаться, выбираете вы. Без вашего согласия заявку не передадут ни в один банк.'],
  },
  en: {
    title: 'Mortgage calculator', description: 'Enter the home price, down payment, term and rate to see the monthly payment and a year-by-year breakdown.',
    lead: 'Change the numbers and the result updates at once. Take the rate from the terms your bank gave you.',
    downIs: (sum: string) => `That is ${sum}`, rateHint: 'Darcha does not list bank rates because they change quickly. Enter the one your bank quoted.',
    total: 'Total paid to the bank', principal: 'Principal',
    breakdown: 'Year by year', caption: 'Amounts in millions of UZS. The payment is the same every month, but interest takes a bigger share at the start.', year: 'Year', interestCol: 'Interest', principalCol: 'Loan', left: 'Remaining',
    note: 'This is an estimate. Insurance, valuation and bank fees are not included.',
    formTitle: 'Leave a request', formLead: 'The calculation above is attached to your request. Darcha is not a bank: the bank decides whether to lend and at what rate.',
    attached: (cost: string, down: number, years: string, rate: string) => `Home price ${cost}, down payment ${down}%, term ${years}, rate ${rate}%`,
    terms: (years: string, rate: string) => `Term: ${years}. Rate: ${rate}%.`,
    comment: 'Anything else', commentHint: 'For example: your type of income, a bank you already use, a good time to call',
    submit: 'Send request',
    next: ['Someone at Darcha reads your request and will try to get in touch.', 'Together you go over the price, the down payment and the term.', 'You choose which bank to apply to. Your request is not passed to any bank without your consent.'],
  },
});

export const consultation = /*#__PURE__*/ dict({
  uz: {
    title: 'Bepul maslahat', description: "Uy olish, sotish yoki ijara bo'yicha savolingizni yozing. Darcha xodimi o'qib chiqib, siz bilan bog'lanishga harakat qiladi.",
    lead: "Nima qilmoqchi ekaningizni yozing, biz siz bilan bog'lanishga harakat qilamiz. Maslahat uchun pul olinmaydi.",
    canTitle: 'Nimada yordam beramiz', can: ['Byudjetingizga mos tuman va uy turini tanlash', "E'lonni qanday yozish va narxni nima bilan solishtirish", "Uyni ko'rganda va zakalat berishdan oldin nimani so'rash"],
    cantTitle: 'Nimani qilmaymiz', cant: "Hujjat haqiqiyligini tasdiqlamaymiz va bitimda qatnashmaymiz. Buning uchun notarius va kadastr organiga murojaat qiling.",
    intent: 'Nima qilmoqchisiz?', type: 'Uy turi', unsure: 'Hali aniq emas', region: 'Viloyat yoki shahar', district: 'Tuman', anyDistrict: 'Istalgan tuman', budget: 'Byudjet yoki narx', currency: 'Valyuta', usd: 'AQSh dollari',
    comment: 'Savolingiz', commentHint: "Masalan: necha kishi yashaydi, qaysi joyga yaqin bo'lsin, qachon ko'chmoqchisiz", submit: 'Maslahat olish',
    next: ["Darcha xodimi arizani o'qib, siz bilan bog'lanishga harakat qiladi.", 'Suhbatda shartlaringizni aniqlashtirib, keyingi qadamni kelishasiz.', "Qo'ng'iroqni kutib o'tirmang: e'lonlarni hozirdanoq ko'rishingiz mumkin."],
  },
  ru: {
    title: 'Бесплатная консультация', description: 'Напишите, что хотите: купить, продать, снять или сдать. Сотрудник Darcha прочитает вопрос и постарается с вами связаться.',
    lead: 'Напишите, что собираетесь сделать, и мы постараемся с вами связаться. Денег за консультацию не берём.',
    canTitle: 'С чем поможем', can: ['Выбрать район и тип жилья под ваш бюджет', 'Понять, как составить объявление и с чем сравнить цену', 'Решить, что спросить на просмотре и до задатка'],
    cantTitle: 'Чего не делаем', cant: 'Не подтверждаем подлинность документов и не участвуем в сделке. Для этого обратитесь к нотариусу и в кадастровый орган.',
    intent: 'Что хотите сделать?', type: 'Тип жилья', unsure: 'Пока не знаю', region: 'Область или город', district: 'Район', anyDistrict: 'Любой район', budget: 'Бюджет или цена', currency: 'Валюта', usd: 'доллары США',
    comment: 'Ваш вопрос', commentHint: 'Например: сколько человек будет жить, рядом с чем, когда планируете переезд', submit: 'Получить консультацию',
    next: ['Сотрудник Darcha прочитает заявку и постарается с вами связаться.', 'В разговоре уточните условия и договоритесь о следующем шаге.', 'Ждать звонка не обязательно: объявления можно смотреть уже сейчас.'],
  },
  en: {
    title: 'Free advice', description: 'Tell us whether you want to buy, sell, rent or let. Someone at Darcha will read it and try to get in touch.',
    lead: 'Tell us what you plan to do and we will try to get in touch. There is no charge for advice.',
    canTitle: 'What we can help with', can: ['Choosing an area and type of home that fits your budget', 'Writing a listing and knowing what to compare your price with', 'Deciding what to ask at a viewing and before paying a deposit'],
    cantTitle: 'What we do not do', cant: 'We do not confirm that documents are genuine and we take no part in the deal. For that, see a notary and the cadastre office.',
    intent: 'What do you want to do?', type: 'Type of home', unsure: 'Not sure yet', region: 'Region or city', district: 'District', anyDistrict: 'Any district', budget: 'Budget or price', currency: 'Currency', usd: 'US dollars',
    comment: 'Your question', commentHint: 'For example: how many people will live there, what it should be close to, when you plan to move', submit: 'Get advice',
    next: ['Someone at Darcha reads your request and will try to get in touch.', 'On the call you go over what you need and agree on the next step.', 'No need to wait for the call: you can browse listings right now.'],
  },
});

export const news = /*#__PURE__*/ dict({
  uz: {
    title: 'Yangiliklar va maslahatlar', description: 'Uy olish, sotish, ijara, ipoteka va hujjatlar haqida sodda tilda yozilgan maqolalar.',
    lead: 'Uy olish, sotish va ijara haqida sodda tilda.', filter: 'Mavzular',
    category: { market: 'Bozor', mortgage: 'Ipoteka', documents: 'Hujjatlar', advice: 'Maslahat', newbuilds: 'Yangi uylar' },
    empty: "Bu mavzuda hali maqola yo'q", emptyHint: "Boshqa mavzularni ko'rib chiqing.", related: 'Shu mavzuda yana',
  },
  ru: {
    title: 'Новости и советы', description: 'Статьи простым языком о покупке, продаже, аренде, ипотеке и документах на жильё.',
    lead: 'О покупке, продаже и аренде жилья простым языком.', filter: 'Темы',
    category: { market: 'Рынок', mortgage: 'Ипотека', documents: 'Документы', advice: 'Советы', newbuilds: 'Новостройки' },
    empty: 'Статей на эту тему пока нет', emptyHint: 'Посмотрите другие темы.', related: 'Ещё на эту тему',
  },
  en: {
    title: 'News and advice', description: 'Plain-language articles about buying, selling, renting, mortgages and property documents.',
    lead: 'Buying, selling and renting a home, in plain language.', filter: 'Topics',
    category: { market: 'Market', mortgage: 'Mortgage', documents: 'Documents', advice: 'Advice', newbuilds: 'New builds' },
    empty: 'No articles on this topic yet', emptyHint: 'Have a look at the other topics.', related: 'More on this topic',
  },
});

export const agents = /*#__PURE__*/ dict({
  uz: {
    title: 'Rieltorlar', description: "O'zbekistondagi rieltorlar: e'lonlari, ish hududi va ular bilan gaplashgan odamlarning sharhlari.",
    lead: "Sharhni faqat shu rieltor bilan Darchada bog'langan odam yoza oladi.",
    name: 'Ismi', region: 'Hudud', anyRegion: 'Hamma hududlar', sort: 'Tartib', by: { rating: 'Bahosi yuqori', reviews: "Sharhi ko'p" }, find: 'Topish', found: (n: number) => `${n} ta rieltor topildi`,
    empty: 'Bunday rieltor topilmadi', emptyHint: 'Ismni qisqartirib yozing yoki boshqa hududni tanlang.', reset: "Hammasini ko'rsatish",
    noReviews: "Hali sharh yo'q", moreRegions: (names: string, n: number) => `${names} va yana ${n} ta hudud`, joined: (d: string) => `Darchaga qo'shilgan: ${d}`,
    profileDescription: (name: string) => `${name}: faol e'lonlari va sharhlar.`,
    listings: "Faol e'lonlari", noListings: "Hozir faol e'loni yo'q", noListingsHint: "Boshqa sotuvchilarning e'lonlarini ko'rib turing.",
    reviews: 'Sharhlar', noReviewsHint: "Bu sotuvchi bilan gaplashgan bo'lsangiz, birinchi bo'lib yozing.",
    form: {
      title: 'Sharh qoldirish', mine: 'Sizning sharhingiz', rating: 'Baho', stars: (n: number) => `5 balldan ${n}`, body: 'Qanday gaplashdingiz?', hint: "Masalan: vaqtida javob berdimi, e'lon haqiqatga mos keldimi", pick: 'Bahoni tanlang', save: 'Sharhni yuborish', update: "Sharhni o'zgartirish", saved: 'Sharhingiz chiqdi',
      removeAsk: "Sharhingiz o'chirilsinmi?", removeHint: 'Baho va matn sahifadan olib tashlanadi.', removed: "Sharh o'chirildi",
      login: 'Sharh yozish uchun avval kiring.', noContact: "Sharhni shu sotuvchiga yozgan yoki raqamini ochgan odamgina qoldira oladi. E'lonlaridan birini ochib bog'laning, keyin bu yerga qayting.", toListings: "E'lonlarini ko'rish",
    },
  },
  ru: {
    title: 'Риелторы', description: 'Риелторы Узбекистана: их объявления, где работают и отзывы тех, кто с ними общался.',
    lead: 'Отзыв может оставить только тот, кто связывался с риелтором через Darcha.',
    name: 'Имя', region: 'Регион', anyRegion: 'Все регионы', sort: 'Порядок', by: { rating: 'По оценке', reviews: 'По числу отзывов' }, find: 'Найти', found: (n: number) => `Найдено риелторов: ${n}`,
    empty: 'Такого риелтора нет', emptyHint: 'Напишите имя короче или выберите другой регион.', reset: 'Показать всех',
    noReviews: 'Отзывов пока нет', moreRegions: (names: string, n: number) => `${names} и ещё ${n}`, joined: (d: string) => `На Darcha с ${d}`,
    profileDescription: (name: string) => `${name}: активные объявления и отзывы.`,
    listings: 'Активные объявления', noListings: 'Сейчас нет активных объявлений', noListingsHint: 'Посмотрите объявления других продавцов.',
    reviews: 'Отзывы', noReviewsHint: 'Если вы общались с этим продавцом, напишите первым.',
    form: {
      title: 'Оставить отзыв', mine: 'Ваш отзыв', rating: 'Оценка', stars: (n: number) => `${n} из 5`, body: 'Как прошло общение?', hint: 'Например: ответил ли вовремя, совпало ли объявление с реальностью', pick: 'Выберите оценку', save: 'Отправить отзыв', update: 'Изменить отзыв', saved: 'Отзыв опубликован',
      removeAsk: 'Удалить ваш отзыв?', removeHint: 'Оценка и текст исчезнут со страницы.', removed: 'Отзыв удалён',
      login: 'Чтобы написать отзыв, войдите.', noContact: 'Отзыв может оставить только тот, кто написал продавцу или открыл его номер. Откройте одно из его объявлений, свяжитесь и возвращайтесь сюда.', toListings: 'Смотреть объявления',
    },
  },
  en: {
    title: 'Agents', description: 'Property agents in Uzbekistan: their listings, where they work and reviews from people who contacted them.',
    lead: 'Only people who contacted an agent through Darcha can review them.',
    name: 'Name', region: 'Region', anyRegion: 'All regions', sort: 'Order', by: { rating: 'Highest rated', reviews: 'Most reviewed' }, find: 'Find', found: (n: number) => (n === 1 ? '1 agent found' : `${n} agents found`),
    empty: 'No such agent', emptyHint: 'Try a shorter name or another region.', reset: 'Show everyone',
    noReviews: 'No reviews yet', moreRegions: (names: string, n: number) => `${names} and ${n} more`, joined: (d: string) => `On Darcha since ${d}`,
    profileDescription: (name: string) => `${name}: current listings and reviews.`,
    listings: 'Current listings', noListings: 'No current listings', noListingsHint: 'Have a look at what other sellers have.',
    reviews: 'Reviews', noReviewsHint: 'If you have dealt with this seller, be the first to write.',
    form: {
      title: 'Write a review', mine: 'Your review', rating: 'Rating', stars: (n: number) => `${n} out of 5`, body: 'How did it go?', hint: 'For example: did they reply on time, did the listing match reality', pick: 'Choose a rating', save: 'Send review', update: 'Update review', saved: 'Your review is live',
      removeAsk: 'Delete your review?', removeHint: 'The rating and text will be removed from this page.', removed: 'Review deleted',
      login: 'Log in to write a review.', noContact: 'Only people who wrote to this seller or opened their number can leave a review. Open one of their listings, get in touch, then come back here.', toListings: 'See their listings',
    },
  },
});

export const supporters = /*#__PURE__*/ dict({
  uz: {
    title: "Darcha chirog'ini yoqib turganlar", description: "Darchaga ixtiyoriy yordam bergan odamlar va ularga qo'shilish yo'li.",
    lead: "E'lonlarni odam tekshiradi, suratlar serverda turadi, kirish kodi SMS orqali boradi. Bularning hammasi xarajat talab qiladi. Xohlasangiz, shu xarajatga hissa qo'shing.",
    fair: "Bu sovg'a: evaziga e'loningiz yuqoriga chiqmaydi, tekshiruv ham yumshamaydi. Darchadan avvalgidek foydalanaverasiz.",
    formTitle: "Qo'shilish", amount: 'Summa', other: 'Boshqa', otherLabel: "Summa, so'mda", range: "1 000 so'mdan 50 000 000 so'mgacha yozing", anonymous: "Ismim ko'rinmasin", balance: (s: string) => `Balansingizda ${s} bor.`,
    give: (s: string) => `Balansdan ${s} berish`, thanks: 'Rahmat! Yana bitta deraza yondi', poor: "Balansda buncha mablag' yo'q. Avval to'ldiring, keyin shu yerga qayting.", topUp: "Balansni to'ldirish", login: 'Balansdan berish uchun avval kiring.',
    wall: 'Yongan derazalar', wallLead: "Har bir deraza bitta yordam. Oxirgi 100 tasi ko'rinadi.", anon: 'Ismini aytmagan', first: 'Birinchi derazani siz yoqing',
  },
  ru: {
    title: 'Те, кто зажигает свет в Darcha', description: 'Люди, которые добровольно помогли Darcha, и как к ним присоединиться.',
    lead: 'Объявления проверяет человек, фото лежат на сервере, код для входа приходит по SMS. Всё это стоит денег. Если хотите, разделите с нами эти расходы.',
    fair: 'Это подарок: объявление от него не поднимется, и проверка не станет мягче. Пользоваться Darcha можно как и раньше.',
    formTitle: 'Присоединиться', amount: 'Сумма', other: 'Другая', otherLabel: 'Сумма в сумах', range: 'Введите от 1 000 до 50 000 000 сум', anonymous: 'Не показывать моё имя', balance: (s: string) => `На вашем балансе ${s}.`,
    give: (s: string) => `Отдать с баланса ${s}`, thanks: 'Спасибо! Зажглось ещё одно окно', poor: 'На балансе столько нет. Пополните его и возвращайтесь сюда.', topUp: 'Пополнить баланс', login: 'Чтобы помочь с баланса, сначала войдите.',
    wall: 'Зажжённые окна', wallLead: 'Каждое окно означает одну помощь. Видны последние 100.', anon: 'Имя скрыто', first: 'Зажгите первое окно',
  },
  en: {
    title: 'The people keeping the lights on', description: 'People who chose to support Darcha, and how to join them.',
    lead: 'A person checks every listing, photos sit on a server and login codes go out by SMS. All of that costs money. If you like, you can share the cost.',
    fair: 'This is a gift. It will not move your listing up or soften the review, and you can use Darcha exactly as before.',
    formTitle: 'Join in', amount: 'Amount', other: 'Other', otherLabel: 'Amount in UZS', range: 'Enter from 1 000 to 50 000 000 UZS', anonymous: 'Do not show my name', balance: (s: string) => `You have ${s} in your balance.`,
    give: (s: string) => `Give ${s} from balance`, thanks: 'Thank you! One more window is lit', poor: 'Your balance is too low for that. Top it up, then come back here.', topUp: 'Top up balance', login: 'Log in first to give from your balance.',
    wall: 'Lit windows', wallLead: 'Each window is one gift. The latest 100 are shown.', anon: 'Name withheld', first: 'Light the first window',
  },
});

export const partners = /*#__PURE__*/ dict({
  uz: {
    title: 'Reklama va hamkorlik', description: 'Darchada nimani reklama qilish mumkin va hamkorlikni qanday taklif qilish kerak.',
    lead: "Darchaga uy qidirayotgan odam kiradi. Ishingiz unga foydali bo'lsa, gaplashamiz.",
    whoTitle: 'Nimani reklama qilish mumkin',
    who: [
      { name: 'Yangi binolar', text: "Quruvchi binodagi uylarni bitta hisobdan joylaydi, loyiha haqida maqola tayyorlaymiz. Topshirish muddati va hujjatlar holati ochiq yoziladi." },
      { name: 'Ipoteka va sug\'urta', text: "Bank yoki sug'urta shartlarini sodda tilda tushuntiramiz. Roziligi yo'q odamning raqami berilmaydi." },
      { name: 'Rieltorlik agentligi', text: "Ko'p e'lon uchun tarif va xodimlarni tasdiqlash." },
      { name: 'Uy uchun xizmatlar', text: "Ta'mir, mebel, ko'chish, tozalash, baholash: uy olgan odamga keyin kerak bo'ladigan ishlar." },
    ],
    rulesTitle: 'Qoidamiz', rules: ["Reklama e'londan ajralib turadi va reklama ekani yozib qo'yiladi.", "Yo'q uy, soxta chegirma va bajarilmaydigan va'da chiqmaydi.", 'Foydalanuvchining raqami uning roziligisiz berilmaydi.', 'Narx va muddat joylashuvga bog\'liq, yozma kelishiladi.'],
    soloTitle: "Bitta uyni ko'proq odamga ko'rsatmoqchimisiz?", solo: "Bu ariza kerak emas: [e'lon bering](/post) va kabinetda VIP yoki TOP xizmatini yoqing.",
    formTitle: 'Taklifingizni yozing', comment: 'Kompaniya va taklif', commentHint: 'Kompaniya nomi, nimani reklama qilmoqchisiz, qachon va qaysi hududda', submit: 'Taklifni yuborish',
    next: ["Darcha xodimi taklifni o'qib chiqadi va kelishish mumkin bo'lsa, siz bilan bog'lanadi.", 'Joylashuv, muddat va narxni kelishasiz.', 'Kelishuv yozma rasmiylashtiriladi, reklama shundan keyin chiqadi.'],
  },
  ru: {
    title: 'Реклама и партнёрство', description: 'Что можно рекламировать на Darcha и как предложить сотрудничество.',
    lead: 'На Darcha приходят те, кто ищет жильё. Если ваше дело им полезно, давайте поговорим.',
    whoTitle: 'Что можно рекламировать',
    who: [
      { name: 'Новостройки', text: 'Застройщик размещает квартиры с одного аккаунта, а мы готовим статью о проекте. Срок сдачи и состояние документов указываются открыто.' },
      { name: 'Ипотека и страхование', text: 'Объясним условия банка или страховой простым языком. Номер человека без его согласия не передаём.' },
      { name: 'Агентство недвижимости', text: 'Тариф для большого числа объявлений и подтверждение сотрудников.' },
      { name: 'Услуги для дома', text: 'Ремонт, мебель, переезд, уборка, оценка: всё, что понадобится после покупки.' },
    ],
    rulesTitle: 'Наши правила', rules: ['Реклама отличается от объявлений и подписана как реклама.', 'Несуществующее жильё, ложные скидки и пустые обещания не выходят.', 'Номер пользователя без его согласия не передаём.', 'Цена и срок зависят от размещения и согласуются письменно.'],
    soloTitle: 'Хотите показать одну квартиру большему числу людей?', solo: 'Эта заявка не нужна: [разместите объявление](/post) и включите VIP или TOP в кабинете.',
    formTitle: 'Напишите предложение', comment: 'Компания и предложение', commentHint: 'Название компании, что хотите рекламировать, когда и в каком регионе', submit: 'Отправить предложение',
    next: ['Сотрудник Darcha прочитает предложение и, если сотрудничество возможно, свяжется с вами.', 'Согласуете размещение, срок и цену.', 'Договорённость оформим письменно, после этого реклама выйдет.'],
  },
  en: {
    title: 'Advertising and partnership', description: 'What you can advertise on Darcha and how to propose working together.',
    lead: 'People come to Darcha to look for a home. If your business is useful to them, let us talk.',
    whoTitle: 'What you can advertise',
    who: [
      { name: 'New buildings', text: 'The developer lists homes from one account and we prepare an article about the project. Handover dates and the state of the paperwork are stated openly.' },
      { name: 'Mortgages and insurance', text: 'We explain the terms of a bank or insurer in plain language. We never pass on the number of someone who has not agreed.' },
      { name: 'Property agencies', text: 'A plan for a large number of listings, and verification for your staff.' },
      { name: 'Home services', text: 'Renovation, furniture, moving, cleaning, valuation: the work people need once they have the keys.' },
    ],
    rulesTitle: 'Our rules', rules: ['Advertising looks different from listings and is labelled as advertising.', 'Homes that do not exist, fake discounts and empty promises are not published.', 'We do not hand over a user\'s number without their consent.', 'Price and dates depend on the placement and are agreed in writing.'],
    soloTitle: 'Want more people to see one home?', solo: 'You do not need this form: [list the home](/post) and switch on VIP or TOP in your account.',
    formTitle: 'Write your proposal', comment: 'Company and proposal', commentHint: 'Company name, what you want to advertise, when and in which region', submit: 'Send proposal',
    next: ['Someone at Darcha reads your proposal and gets in touch if it is a fit.', 'You agree on placement, dates and price.', 'The agreement is put in writing, and then the advertising goes live.'],
  },
});

export const app = /*#__PURE__*/ dict({
  uz: {
    title: "Darchani telefoningizga qo'ying", description: "Darchani Android yoki iPhone bosh ekraniga ilova kabi qo'shish yo'riqnomasi.",
    lead: "App Store va Google Play'da Darcha ilovasi yo'q. Uning o'rniga saytni bosh ekranga qo'shing: belgisi chiqadi va Darcha manzil satrisiz, alohida oynada ochiladi.",
    android: { title: 'Android, Chrome', steps: ["Shu sahifani Chrome'da oching.", "Yuqori o'ngdagi uch nuqtali menyuni bosing.", "“Bosh ekranga qo'shish” yoki “Ilovani o'rnatish” bandini tanlang.", "“Qo'shish” tugmasini bosing. Darcha belgisi bosh ekranda paydo bo'ladi."] },
    ios: { title: 'iPhone, Safari', steps: ["Shu sahifani Safari'da oching.", "Ulashish tugmasini bosing: kvadrat ichidan yuqoriga chiqqan belgi. Yangi iOS'da u uch nuqta ichida bo'lishi mumkin.", "Ro'yxatni surib, “Add to Home Screen” bandini tanlang. Telefon ruscha bo'lsa, u «На экран „Домой“» deb yozilgan.", "Yuqori o'ngdagi “Add” («Добавить») tugmasini bosing."] },
    limitsTitle: 'Haqiqiy ilovadan farqi', limits: ['Internetsiz ishlamaydi.', "Telefon ekraniga bildirishnoma yubormaydi: yangi xabarlar Darchani ochganda ko'rinadi.", 'Yangilash shart emas: har safar oxirgi holati ochiladi.'],
    remove: "Belgi kerak bo'lmasa, uni oddiy ilova kabi o'chirasiz. Hisobingiz va e'lonlaringiz joyida qoladi.",
  },
  ru: {
    title: 'Поставьте Darcha на телефон', description: 'Как добавить Darcha на главный экран Android или iPhone, чтобы сайт открывался как приложение.',
    lead: 'Приложения Darcha в App Store и Google Play нет. Вместо него добавьте сайт на главный экран: появится значок, и Darcha будет открываться в отдельном окне без адресной строки.',
    android: { title: 'Android, Chrome', steps: ['Откройте эту страницу в Chrome.', 'Нажмите меню с тремя точками справа вверху.', 'Выберите «Добавить на главный экран» или «Установить приложение».', 'Нажмите «Добавить». Значок Darcha появится на главном экране.'] },
    ios: { title: 'iPhone, Safari', steps: ['Откройте эту страницу в Safari.', 'Нажмите «Поделиться»: квадрат со стрелкой вверх. В новых версиях iOS кнопка может быть спрятана за тремя точками.', 'Прокрутите список и выберите «На экран „Домой“».', 'Нажмите «Добавить» справа вверху.'] },
    limitsTitle: 'Чем отличается от настоящего приложения', limits: ['Без интернета не работает.', 'Не присылает уведомления на экран телефона: новые сообщения видны, когда вы открываете Darcha.', 'Обновлять не нужно: каждый раз открывается последняя версия.'],
    remove: 'Если значок больше не нужен, удалите его как обычное приложение. Аккаунт и объявления останутся.',
  },
  en: {
    title: 'Put Darcha on your phone', description: 'How to add Darcha to your Android or iPhone home screen so it opens like an app.',
    lead: 'There is no Darcha app in the App Store or Google Play. You can add the site to your home screen instead: you get an icon, and Darcha opens in its own window without the address bar.',
    android: { title: 'Android, Chrome', steps: ['Open this page in Chrome.', 'Tap the three-dot menu at the top right.', 'Choose “Add to Home screen” or “Install app”.', 'Tap “Add”. The Darcha icon appears on your home screen.'] },
    ios: { title: 'iPhone, Safari', steps: ['Open this page in Safari.', 'Tap Share: the square with an arrow pointing up. On newer iOS versions it may sit behind the three dots.', 'Scroll down the list and choose “Add to Home Screen”.', 'Tap “Add” at the top right.'] },
    limitsTitle: 'How it differs from a real app', limits: ['It does not work without internet.', 'It does not send notifications to your phone screen: you see new messages when you open Darcha.', 'There is nothing to update. You always get the latest version.'],
    remove: 'If you no longer want the icon, remove it like any other app. Your account and listings stay as they are.',
  },
});

// Javoblar — Markdown. Raqamlar API qoidalari bilan bir xil (docs/API.md): chegara o'zgarsa, shu yerni ham yangilang.
export const help = /*#__PURE__*/ dict({
  uz: {
    title: 'Yordam', description: "E'lon berish, qidiruv, to'lov va xavfsizlik bo'yicha savollarga javoblar.",
    lead: "Savolingizni yozing yoki ro'yxatdan toping.", search: 'Savollar ichidan qidirish', none: 'Bunday savol topilmadi', noneHint: 'Boshqacha yozib ko\'ring yoki savolingizni bizga yuboring.', toForm: 'Savol yuborish', found: (n: number) => `${n} ta javob topildi`,
    formTitle: 'Javob topilmadimi?', formLead: "Nima bo'lganini yozing. E'lon haqida bo'lsa, uning havolasini, to'lov haqida bo'lsa, vaqti va summasini qo'shing.", comment: 'Savolingiz', submit: 'Savolni yuborish',
    next: ["Darcha xodimi savolingizni o'qib, siz bilan bog'lanishga harakat qiladi.", "Tekshirish uchun SMS kod yoki parol so'ralmaydi. Kimdir so'rasa, aytmang."],
    groups: [
      { title: "E'lon berish", items: [
        { q: "E'lon berish pullikmi?", a: "Yo'q. Bir vaqtda beshtagacha e'lon bepul: faol turgani ham, tekshiruvda turgani ham hisobga kiradi. Ko'proq kerak bo'lsa, eskisini arxivlang yoki kabinetda tarif oling." },
        { q: "E'lonim nega darrov chiqmadi?", a: "Har bir e'lonni avval moderator ko'radi. Shu paytda kabinetda uning holati \"Tekshiruvda\" bo'ladi. Natija haqida bildirishnoma keladi." },
        { q: "E'lonim rad etildi. Endi nima qilaman?", a: "Sababi kabinetda, shu e'lonning yonida yozilgan. Aytilgan joyini tuzatib saqlang: e'lon yana tekshiruvga ketadi." },
        { q: "E'lon necha kun turadi?", a: "Tasdiqlangan kundan 30 kun. Tugashiga uch kun qolganda eslatamiz. Uy hali bo'sh bo'lsa, kabinetda muddatini uzaytiring: yana 30 kun qo'shiladi (lekin bugundan boshlab 60 kundan oshmaydi), qayta tekshiruv bo'lmaydi. O'zingiz arxivga olgan e'lon esa qaytarilganda yana tekshiriladi." },
        { q: "Narxni o'zgartirsam, e'lon yo'qolib qoladimi?", a: "Yo'q. Faqat narx o'zgarsa, e'lon joyida turaveradi. Matn, surat yoki manzil o'zgarsa, qayta tekshiruvdan o'tadi va shu vaqtda ko'rinmaydi." },
        { q: 'Qanday suratlar yuklash mumkin?', a: "1 tadan 20 tagacha, har biri 12 MB dan oshmasin. JPEG, PNG, WebP va AVIF bo'ladi. iPhone suratni o'zi JPEG qilib yuboradi. Surat ichidagi joylashuv ma'lumoti yuklash paytida o'chiriladi." },
      ] },
      { title: 'Uy qidirish', items: [
        { q: 'Sotuvchining raqamini qanday ko\'raman?', a: "Hisobingizga kiring va e'lon sahifasida raqamni ochish tugmasini bosing. Qo'ng'iroq qilishni istamasangiz, o'sha yerdan xabar yozing: suhbat kabinetda saqlanadi." },
        { q: "Yangi e'lon chiqqanda xabar olsam bo'ladimi?", a: "Ha. [Qidiruvda](/search) shartlarni tanlab, qidiruvni saqlang va xabar berishni yoqing. Mos e'lon chiqsa, Darcha bildirishnomalarida ko'rasiz." },
        { q: "E'lon shubhali ko'rinsa, nima qilay?", a: "E'lon sahifasidagi shikoyat tugmasini bosing va sababini tanlang: uy yo'q, sotilgan, narxi yoki surati boshqa. Moderator tekshiradi. Buning uchun ro'yxatdan o'tish shart emas." },
        { q: 'Zakalat berishdan oldin nimani tekshiray?', a: "Uyni o'z ko'zingiz bilan ko'ring, egasining hujjatini va uy hujjatlarini so'rang, kelishuvni notariusda rasmiylashtiring. Darcha bitimda qatnashmaydi va pulni ushlab turmaydi. Batafsil: [hujjatlar haqidagi maqolalar](/news?category=documents)." },
      ] },
      { title: "To'lov va xizmatlar", items: [
        { q: 'VIP, TOP va yangilash nimasi bilan farq qiladi?', a: "- **VIP**: e'longa belgi qo'yiladi va u bosh sahifada alohida ko'rsatiladi.\n- **TOP**: mos qidiruvda boshqa e'lonlardan oldin turadi.\n- **Yangilash**: e'lon \"yangilari\" ro'yxatida bir marta yuqoriga chiqadi.\n\nNarxi va necha kun ishlashi to'lovdan oldin yoziladi. Xizmatlar faqat faol e'lon uchun." },
        { q: 'Ipoteka kalkulyatori qanday hisoblaydi?', a: "Uy narxi, boshlang'ich to'lov, muddat va yillik foizni o'zingiz kiritasiz, kalkulyator oylik to'lovni taxminan hisoblaydi. E'lon sahifasidagi \"Ipotekaga olinsa\" bloki ham shu usulda ishlaydi. Bu bank taklifi emas: aniq foiz, boshlang'ich to'lov va qo'shimcha xarajatlarni bank aytadi." },
        { q: "Qanday to'layman?", a: "Kabinetda balansni Payme yoki Click orqali to'ldirasiz, xizmat puli shu balansdan yechiladi. Karta raqamini Darcha ko'rmaydi: u to'lov tizimining o'z sahifasida yoziladi." },
        { q: 'Pul yechildi, balansga tushmadi', a: "Bir necha daqiqa kutib, sahifani yangilang. Baribir tushmasa, pastdagi shakl orqali yozing: to'lov vaqti, summasi va qaysi tizim orqali to'laganingiz kerak bo'ladi." },
      ] },
      { title: 'Hisob va xavfsizlik', items: [
        { q: 'Parolsiz qanday kiriladi?', a: "Telefon raqamingizni yozasiz, SMS orqali kod keladi. Birinchi marta kirganda hisob o'zi ochiladi. Kodni hech kimga aytmang, Darcha xodimi ham uni so'ramaydi." },
        { q: 'Ikki bosqichli kirish nima?', a: "Yoqsangiz, SMS koddan keyin parol ham so'raladi. Yoqqan paytda bir martalik tiklash kodi beriladi: uni telefondan boshqa joyda saqlang. Parol esdan chiqsa, shu kod bilan kirasiz, shunda himoya o'chadi va uni qaytadan yoqasiz." },
        { q: "Telefonim yo'qoldi yoki boshqa odam kirgan", a: "Boshqa qurilmadan kirib, kabinetdagi «Kirilgan qurilmalar» ro'yxatidan begonasini yoki hammasini chiqaring. Keyin ikki bosqichli kirishni yoqing." },
        { q: '"Tasdiqlangan" belgisi nimani bildiradi?', a: "Odam yoki agentlik hujjatini yuborgan va xodimimiz uni ko'rib chiqqan. Bu uyning hujjatlari tekshirilganini bildirmaydi. Belgini kabinetda so'rash mumkin, hujjat suratini faqat xodimlar ko'radi." },
      ] },
      { title: 'Rieltorlar uchun', items: [
        { q: "Rieltorlar ro'yxatiga qanday qo'shilaman?", a: "Kabinetdagi profilda hisob turini rieltorga o'zgartiring. Ismingiz [rieltorlar sahifasida](/agents) chiqadi. Surat va o'zingiz haqingizda bir-ikki gap yozsangiz, odamlar osonroq topadi." },
        { q: 'Tarif nima beradi?', a: "Bir vaqtda ko'proq e'lon, har davrda bir nechta bepul VIP va mijozlar arizasidagi to'liq telefon raqami. Arizada faqat bunga rozi bo'lgan odamlar ko'rinadi." },
        { q: "Sharhni o'chirtirsam bo'ladimi?", a: "Sharhni faqat siz bilan Darchada bog'langan odam yozadi va o'zi o'chira oladi. Haqorat yoki yolg'on bo'lsa, pastdagi shakl orqali yozing, ko'rib chiqamiz. Shunchaki past baho uchun o'chirilmaydi." },
      ] },
    ],
  },
  ru: {
    title: 'Помощь', description: 'Ответы о размещении объявлений, поиске, оплате и безопасности аккаунта.',
    lead: 'Напишите вопрос или найдите его в списке.', search: 'Поиск по вопросам', none: 'Такого вопроса не нашлось', noneHint: 'Попробуйте сказать иначе или отправьте вопрос нам.', toForm: 'Задать вопрос', found: (n: number) => `Найдено ответов: ${n}`,
    formTitle: 'Не нашли ответ?', formLead: 'Опишите, что случилось. Если речь об объявлении, добавьте ссылку; если об оплате, укажите время и сумму.', comment: 'Ваш вопрос', submit: 'Отправить вопрос',
    next: ['Сотрудник Darcha прочитает вопрос и постарается с вами связаться.', 'Код из SMS и пароль для проверки не нужны. Если кто-то их просит, не называйте.'],
    groups: [
      { title: 'Размещение объявлений', items: [
        { q: 'Размещение платное?', a: 'Нет. Одновременно можно держать до пяти объявлений бесплатно: считаются и опубликованные, и те, что на проверке. Нужно больше: уберите старое в архив или возьмите тариф в кабинете.' },
        { q: 'Почему объявление не появилось сразу?', a: 'Каждое объявление сначала смотрит модератор. В это время в кабинете у него статус «На проверке». О результате придёт уведомление.' },
        { q: 'Объявление отклонили. Что делать?', a: 'Причина указана в кабинете рядом с объявлением. Исправьте то, о чём написано, и сохраните: объявление снова уйдёт на проверку.' },
        { q: 'Сколько дней висит объявление?', a: '30 дней со дня одобрения. За три дня до конца напомним. Если жильё ещё свободно, продлите срок в кабинете: добавится ещё 30 дней (но не больше 60 дней от сегодняшнего), без новой проверки. Объявление, которое вы сами убрали в архив, при возвращении проверят заново.' },
        { q: 'Если изменить цену, объявление пропадёт?', a: 'Нет. Когда меняется только цена, объявление остаётся на месте. Если изменить текст, фото или адрес, оно снова пройдёт проверку и на это время скроется.' },
        { q: 'Какие фото можно загрузить?', a: 'От 1 до 20 штук, каждое не больше 12 МБ. Подходят JPEG, PNG, WebP и AVIF. iPhone сам отправит фото в JPEG. Данные о месте съёмки удаляются из фото при загрузке.' },
      ] },
      { title: 'Поиск жилья', items: [
        { q: 'Как увидеть номер продавца?', a: 'Войдите в аккаунт и нажмите на странице объявления кнопку, которая открывает номер. Не хотите звонить, напишите там же: переписка сохранится в кабинете.' },
        { q: 'Можно узнавать о новых объявлениях?', a: 'Да. Выберите условия в [поиске](/search), сохраните его и включите оповещения. Подходящее объявление появится в уведомлениях Darcha.' },
        { q: 'Объявление кажется подозрительным. Что делать?', a: 'Нажмите кнопку жалобы на странице объявления и выберите причину: жилья нет, уже продано, другая цена или чужие фото. Модератор проверит. Регистрация для этого не нужна.' },
        { q: 'Что проверить до задатка?', a: 'Посмотрите жильё своими глазами, попросите документы владельца и на само жильё, оформляйте договорённость у нотариуса. Darcha не участвует в сделке и не держит деньги. Подробнее: [статьи о документах](/news?category=documents).' },
      ] },
      { title: 'Оплата и услуги', items: [
        { q: 'Чем отличаются VIP, TOP и обновление?', a: '- **VIP**: объявление получает метку и отдельное место на главной.\n- **TOP**: в подходящем поиске стоит раньше остальных.\n- **Обновление**: объявление один раз возвращается наверх в списке новых.\n\nЦена и число дней указаны до оплаты. Услуги работают только для опубликованных объявлений.' },
        { q: 'Как считает ипотечный калькулятор?', a: 'Вы вводите цену жилья, первый взнос, срок и годовую ставку, а калькулятор примерно считает ежемесячный платёж. Блок «Если брать в ипотеку» на странице объявления считает так же. Это не предложение банка: точную ставку, первый взнос и дополнительные расходы называет банк.' },
        { q: 'Как платить?', a: 'Пополните баланс в кабинете через Payme или Click, стоимость услуг спишется с него. Номер карты Darcha не видит: вы вводите его на странице платёжной системы.' },
        { q: 'Деньги списались, а баланс не пополнился', a: 'Подождите несколько минут и обновите страницу. Если не помогло, напишите через форму ниже: понадобятся время, сумма и система, через которую вы платили.' },
      ] },
      { title: 'Аккаунт и безопасность', items: [
        { q: 'Как войти без пароля?', a: 'Введите номер телефона, придёт SMS с кодом. При первом входе аккаунт создастся сам. Никому не говорите код, сотрудники Darcha его тоже не спрашивают.' },
        { q: 'Что такое двухэтапный вход?', a: 'Если его включить, после кода из SMS понадобится ещё и пароль. При включении вы получите одноразовый код восстановления: храните его не в телефоне. Забыли пароль, войдите с этим кодом: защита отключится, и её можно будет включить заново.' },
        { q: 'Потерял телефон, или в аккаунт вошёл кто-то другой', a: 'Войдите с другого устройства и в кабинете, в списке «Где выполнен вход», завершите чужой сеанс или сразу все. Потом включите двухэтапный вход.' },
        { q: 'Что значит отметка «Проверен»?', a: 'Человек или агентство прислали документ, и наш сотрудник его посмотрел. Это не значит, что проверены документы на жильё. Запросить отметку можно в кабинете, фото документа видят только сотрудники.' },
      ] },
      { title: 'Для риелторов', items: [
        { q: 'Как попасть в список риелторов?', a: 'Смените тип аккаунта на риелтора в профиле. Ваше имя появится на [странице риелторов](/agents). С фото и парой слов о себе вас легче найти.' },
        { q: 'Что даёт тариф?', a: 'Больше объявлений одновременно, несколько бесплатных VIP на каждый период и полный номер телефона в заявках клиентов. В заявках видны только те, кто на это согласился.' },
        { q: 'Можно удалить отзыв?', a: 'Отзыв пишет только тот, кто связывался с вами через Darcha, и он же может его удалить. Если в отзыве оскорбления или ложь, напишите через форму ниже, мы рассмотрим. За одну лишь низкую оценку отзыв не удаляют.' },
      ] },
    ],
  },
  en: {
    title: 'Help', description: 'Answers about listing a home, searching, payments and keeping your account safe.',
    lead: 'Type your question or find it in the list.', search: 'Search the questions', none: 'No question like that', noneHint: 'Try other words, or send us the question.', toForm: 'Ask a question', found: (n: number) => (n === 1 ? '1 answer found' : `${n} answers found`),
    formTitle: 'No answer here?', formLead: 'Tell us what happened. If it is about a listing, add its link. If it is about a payment, add the time and the amount.', comment: 'Your question', submit: 'Send question',
    next: ['Someone at Darcha reads your question and will try to get in touch.', 'We will never ask for your SMS code or password. If someone does, do not share them.'],
    groups: [
      { title: 'Listing a home', items: [
        { q: 'Does it cost money to list?', a: 'No. You can have up to five listings at a time for free, counting both live ones and those in review. If you need more, archive an old one or take a plan in your account.' },
        { q: 'Why did my listing not appear at once?', a: 'A moderator looks at every listing first. Until then your account shows it as "In review". You get a notification with the result.' },
        { q: 'My listing was rejected. What now?', a: 'The reason is shown next to the listing in your account. Fix what it mentions and save: the listing goes back for review.' },
        { q: 'How long does a listing stay up?', a: '30 days from the day it is approved. We remind you three days before the end. If the home is still available, extend it in your account: you get another 30 days (but never more than 60 days from today), with no new review. A listing you archived yourself is reviewed again when you bring it back.' },
        { q: 'If I change the price, does the listing disappear?', a: 'No. When only the price changes, the listing stays where it is. If you change the text, photos or address, it is reviewed again and hidden meanwhile.' },
        { q: 'What photos can I upload?', a: 'From 1 to 20, each up to 12 MB. JPEG, PNG, WebP and AVIF all work. An iPhone sends photos as JPEG by itself. Location data stored inside a photo is removed on upload.' },
      ] },
      { title: 'Looking for a home', items: [
        { q: 'How do I see the seller\'s number?', a: 'Log in and press the button that opens the number on the listing page. If you would rather not call, write from the same place: the chat is kept in your account.' },
        { q: 'Can I hear about new listings?', a: 'Yes. Set your conditions in [search](/search), save the search and switch on alerts. When something fits, you will see it in your Darcha notifications.' },
        { q: 'A listing looks suspicious. What should I do?', a: 'Press the report button on the listing page and pick a reason: the home does not exist, it is already sold, the price or photos are wrong. A moderator checks it. You do not need an account to report.' },
        { q: 'What should I check before paying a deposit?', a: 'See the home in person, ask for the owner\'s documents and the papers for the home, and put the agreement through a notary. Darcha takes no part in the deal and does not hold your money. More in our [articles about documents](/news?category=documents).' },
      ] },
      { title: 'Payments and services', items: [
        { q: 'What is the difference between VIP, TOP and Refresh?', a: '- **VIP**: the listing gets a badge and its own place on the home page.\n- **TOP**: it comes before others in searches it matches.\n- **Refresh**: it returns once to the top of the newest listings.\n\nThe price and number of days are shown before you pay. These services work only for live listings.' },
        { q: 'How does the mortgage calculator work?', a: 'You enter the price, down payment, term and yearly interest rate, and the calculator estimates the monthly payment. The "With a mortgage" block on a listing page works the same way. It is not an offer from a bank: the bank sets the exact rate, down payment and extra costs.' },
        { q: 'How do I pay?', a: 'Top up your balance in your account with Payme or Click, and services are charged to that balance. Darcha never sees your card number: you enter it on the payment provider\'s own page.' },
        { q: 'I was charged but my balance did not change', a: 'Wait a few minutes and refresh the page. If that does not help, write to us with the form below and include the time, the amount and which provider you used.' },
      ] },
      { title: 'Account and security', items: [
        { q: 'How do I log in without a password?', a: 'Enter your phone number and you get a code by SMS. An account is created the first time you log in. Do not share the code with anyone. Darcha staff never ask for it.' },
        { q: 'What is two-step login?', a: 'When it is on, you enter a password after the SMS code. When you switch it on you get a one-time recovery code: keep it somewhere other than your phone. If you forget the password, log in with that code. Protection then switches off and you can set it up again.' },
        { q: 'I lost my phone, or someone else logged in', a: 'Log in from another device and end the unknown session, or all of them, under “Where you are logged in” in your account. Then switch on two-step login.' },
        { q: 'What does the "Verified" badge mean?', a: 'The person or agency sent us a document and someone on our staff checked it. It does not mean the papers for a home were checked. You can ask for the badge in your account. Only staff can see the photo of your document.' },
      ] },
      { title: 'For agents', items: [
        { q: 'How do I join the list of agents?', a: 'Change your account type to agent in your profile. Your name then appears on the [agents page](/agents). A photo and a few words about yourself make you easier to find.' },
        { q: 'What does a plan give me?', a: 'More listings at a time, a few free VIPs each period and full phone numbers in customer requests. Only people who agreed to share their number appear in requests.' },
        { q: 'Can I have a review removed?', a: 'Only someone who contacted you through Darcha can write a review, and they can delete it themselves. If a review is abusive or false, write to us with the form below and we will look into it. A low rating alone is not a reason to remove it.' },
      ] },
    ],
  },
});

// Sahifa matni — Markdown. Huquqshunos ko'rib chiqmaguncha bu qoralama; tepadagi ogohlantirishni shungacha olib tashlamang.
export const terms = /*#__PURE__*/ dict({
  uz: {
    title: "Foydalanish shartlari va shaxsiy ma'lumotlar", description: "Darchadan foydalanish qoidalari va shaxsiy ma'lumotlaringiz bilan nima qilinishi, sodda tilda.",
    draftTitle: 'Bu qoralama', draft: "Matnni hali huquqshunos ko'rib chiqmagan. Sayt ishga tushishidan oldin u tekshirilishi, xizmat egasining nomi va rekvizitlari qo'shilishi shart.",
    body: `## Darcha nima qiladi

Darcha uy-joy e'lonlarini joylaydi va odamlarni bir-biri bilan bog'laydi. Biz uy sotmaymiz, ijaraga bermaymiz va bitimda tomon bo'lmaymiz. Rieltor, bank, notarius yoki baholovchi ham emasmiz. Kelishuv e'lon egasi bilan siz o'rtangizda tuziladi.

## Hisobingiz

- Hisob telefon raqami va SMS kod bilan ochiladi. O'zingizning raqamingizdan foydalaning.
- Kod va parolni hech kimga bermang. Hisobingizdan qilingan ishlar sizniki deb hisoblanadi.
- Begona odam kirganini sezsangiz, kabinetda uning kirishini tugating va bizga yozing.
- Qoidani qo'pol yoki qayta-qayta buzgan hisobni yopishimiz mumkin.

## E'lon qoidalari

- Uy haqiqiy bo'lsin, uni sotish yoki ijaraga berishga haqqingiz bo'lsin.
- Narx, maydon, qavat va manzil to'g'ri yozilsin.
- Suratlar shu uyniki bo'lsin va ularni joylashga haqqingiz bo'lsin.
- Bitta uy uchun bitta e'lon bering. Uy sotilgan yoki band bo'lsa, e'lonni yoping.
- E'londa haqorat, kamsitish yoki boshqa saytning reklamasi bo'lmasin.

Har bir e'lon chiqishidan oldin tekshiriladi. Qoidaga to'g'ri kelmasa, sababini yozib qaytaramiz. Bir vaqtda 5 tagacha e'lon bepul, har bir e'lon 30 kun turadi.

## Pullik xizmatlar

- Balans Payme yoki Click orqali to'ldiriladi. VIP, TOP, yangilash va tariflar shu balansdan to'lanadi.
- Narx va muddat tugmani bosishdan oldin ko'rsatiladi. Xizmat to'lovdan keyin darrov boshlanadi.
- Xizmat bizning xatomiz tufayli ishlamasa, yordam sahifasi orqali yozing: ko'rib chiqamiz va xato tasdiqlansa, puli balansga qaytariladi.
- Ko'proq odam ko'rishiga harakat qilamiz, lekin uy sotilishiga kafolat bermaymiz.
- Darchani qo'llab-quvvatlash uchun berilgan pul sovg'a hisoblanadi va evaziga imtiyoz bermaydi.

## Xabar va sharhlar

Sharhni faqat sotuvchi bilan Darchada bog'langan odam yozadi. O'z tajribangizni yozing, birovning shaxsiy ma'lumotini chiqarmang. Haqorat, tahdid, yolg'on yoki reklama bo'lgan xabar va sharhni olib tashlaymiz.

## Nimaga javob bermaymiz

E'londagi ma'lumotni uning egasi yozadi. Biz ko'rinib turgan xatolarni tekshiramiz, lekin uy hujjatlarining haqiqiyligini tekshirmaymiz. "Tasdiqlangan" belgisi faqat odam yoki agentlik hujjati ko'rilganini bildiradi. Pul berishdan oldin uyni ko'ring, hujjatlarni tekshiring va notariusga murojaat qiling. Ipoteka kalkulyatori taxminiy natija beradi, aniq shartni bank aytadi.

## Qaysi ma'lumotlaringizni saqlaymiz

- **Hisob:** telefon raqami, ism, surat, o'zingiz haqingizda yozganingiz, tanlangan til.
- **Faoliyat:** e'lonlar, xabarlar, sharhlar, saqlangan e'lon va qidiruvlar, qaysi sotuvchining raqamini ochganingiz.
- **Arizalar:** ipoteka, maslahat, hamkorlik va yordam so'rovlarida yozganlaringiz.
- **Kirishlar:** qurilma turi, IP manzil va kirgan vaqt. Bu begona kirishni topish uchun kerak.
- **To'lovlar:** summa, vaqt va holat. Karta raqami bizga kelmaydi.
- **Tasdiqlash hujjatlari:** yopiq joyda turadi, ularni faqat tekshiruvchi xodim ochadi.

Suratga telefon yozib qo'ygan joylashuv va qurilma ma'lumoti yuklash paytida o'chiriladi.

## Ma'lumotni kim ko'radi

- E'lon, sotuvchining ismi, surati, bahosi va sharhlar hammaga ochiq. E'londagi telefon raqami hisobiga kirgan odam tugmani bosganda ko'rinadi.
- Arizangizni Darcha xodimlari ko'radi. Alohida rozilik bersangiz, u 30 kun davomida rieltorlarga ham ko'rinadi. To'liq raqam faqat pullik tarifi bor rieltorga ochiladi. Rozilik bermasangiz, rieltorlar arizani umuman ko'rmaydi.
- SMS yuboruvchi xizmat telefon raqamingizni, Payme va Click esa to'lov summasi va raqamini oladi. Xarita bo'laklari tashqi xizmatdan yuklanadi, u brauzeringizning IP manzilini ko'radi.
- Davlat organiga ma'lumot faqat qonuniy talab bo'lganda beriladi.

## Cookie

Ikkita cookie ishlatamiz: biri hisobga kirganingizni eslab turadi, ikkinchisi yorug' yoki tungi ko'rinishni saqlaydi. Reklama cookie'lari yo'q.

## Ma'lumotni o'zgartirish va o'chirish

Ism, surat va e'lonlarni kabinetda o'zingiz o'zgartirasiz yoki o'chirasiz. Hisobni butunlay o'chirish yoki sizda qanday ma'lumot borligini so'rash uchun [yordam sahifasidan](/help) yozing. Zaxira nusxalarda ma'lumot yana qisqa vaqt qolishi mumkin. To'lov yozuvlari hisobot uchun talab qilinguncha saqlanadi.

## Shartlar o'zgarsa

Yangi matn shu sahifada chiqadi. Huquqingizga ta'sir qiladigan o'zgarishni kuchga kirishidan oldin e'lon qilamiz.

## Savol va shikoyat

[Yordam sahifasidagi](/help) shakl orqali yozing. Kelisha olmasak, nizo qonunda belgilangan tartibda hal qilinadi.`,
  },
  ru: {
    title: 'Условия использования и личные данные', description: 'Правила Darcha и что происходит с вашими личными данными, простым языком.',
    draftTitle: 'Это черновик', draft: 'Текст ещё не проверял юрист. До запуска сайта его нужно проверить и добавить название и реквизиты владельца сервиса.',
    body: `## Что делает Darcha

Darcha размещает объявления о жилье и связывает людей друг с другом. Мы не продаём и не сдаём жильё и не являемся стороной сделки. Мы также не риелтор, не банк, не нотариус и не оценщик. Договорённость заключаете вы и владелец объявления.

## Ваш аккаунт

- Аккаунт открывается по номеру телефона и коду из SMS. Пользуйтесь своим номером.
- Никому не передавайте код и пароль. Действия из вашего аккаунта считаются вашими.
- Если заметили чужой вход, завершите его в кабинете и напишите нам.
- Аккаунт, который грубо или постоянно нарушает правила, мы можем закрыть.

## Правила объявлений

- Жильё существует, и у вас есть право его продавать или сдавать.
- Цена, площадь, этаж и адрес указаны верно.
- Фото сделаны в этом жилье, и вы вправе их публиковать.
- Одно жильё, одно объявление. Продали или сдали, закройте его.
- Без оскорблений, дискриминации и рекламы других сайтов.

Каждое объявление проверяется до публикации. Если оно не подходит, вернём его и напишем причину. Одновременно можно держать до 5 объявлений бесплатно, объявление висит 30 дней.

## Платные услуги

- Баланс пополняется через Payme или Click. С него оплачиваются VIP, TOP, обновление и тарифы.
- Цена и срок видны до нажатия кнопки. Услуга начинается сразу после оплаты.
- Если услуга не сработала по нашей вине, напишите через страницу помощи: мы разберёмся и, если ошибка подтвердится, вернём деньги на баланс.
- Мы стараемся, чтобы объявление увидело больше людей, но не гарантируем продажу.
- Деньги, отданные в поддержку Darcha, считаются подарком и не дают преимуществ.

## Сообщения и отзывы

Отзыв пишет только тот, кто связывался с продавцом через Darcha. Рассказывайте о своём опыте и не публикуйте чужие личные данные. Сообщения и отзывы с оскорблениями, угрозами, ложью или рекламой мы убираем.

## За что мы не отвечаем

Сведения в объявлении пишет его владелец. Мы проверяем заметные ошибки, но не подлинность документов на жильё. Отметка «Проверен» означает только, что мы видели документ человека или агентства. До передачи денег посмотрите жильё, проверьте документы и обратитесь к нотариусу. Ипотечный калькулятор даёт приблизительный результат, точные условия назовёт банк.

## Какие данные мы храним

- **Аккаунт:** номер телефона, имя, фото, рассказ о себе, выбранный язык.
- **Действия:** объявления, сообщения, отзывы, избранное, сохранённые поиски и то, чьи номера вы открывали.
- **Заявки:** то, что вы написали в заявках на ипотеку, консультацию, партнёрство и помощь.
- **Входы:** тип устройства, IP-адрес и время. Это нужно, чтобы заметить чужой вход.
- **Платежи:** сумма, время и состояние. Номер карты к нам не попадает.
- **Документы для проверки:** лежат в закрытом хранилище, их открывает только сотрудник, который проверяет.

Данные о месте съёмки и устройстве, которые телефон записал в фото, удаляются при загрузке.

## Кто видит данные

- Объявление, имя продавца, фото, оценку и отзывы видят все. Номер из объявления видит тот, кто вошёл в аккаунт и нажал кнопку.
- Вашу заявку видят сотрудники Darcha. Если вы дали отдельное согласие, её 30 дней видят и риелторы. Полный номер открывается только риелторам с платным тарифом. Без согласия риелторы не видят заявку вовсе.
- Сервис отправки SMS получает ваш номер, Payme и Click получают сумму и номер платежа. Карта загружается с внешнего сервиса, он видит IP-адрес вашего браузера.
- Государственным органам данные передаются только по законному требованию.

## Cookie

Мы используем два файла cookie: один помнит, что вы вошли, второй хранит светлое или тёмное оформление. Рекламных cookie нет.

## Как изменить или удалить данные

Имя, фото и объявления вы меняете и удаляете сами в кабинете. Чтобы удалить аккаунт целиком или узнать, какие данные о вас есть, напишите со [страницы помощи](/help). В резервных копиях данные могут оставаться ещё недолго. Записи о платежах хранятся столько, сколько требует отчётность.

## Если условия изменятся

Новый текст появится на этой странице. Об изменениях, которые затрагивают ваши права, сообщим здесь до того, как они вступят в силу.

## Вопросы и жалобы

Напишите через форму на [странице помощи](/help). Если договориться не получится, спор решается в порядке, установленном законом.`,
  },
  en: {
    title: 'Terms of use and personal data', description: 'The rules for using Darcha and what happens to your personal data, in plain language.',
    draftTitle: 'This is a draft', draft: 'A lawyer has not reviewed this text yet. Before the site launches it must be checked, and the name and details of the service owner must be added.',
    body: `## What Darcha does

Darcha publishes property listings and puts people in touch. We do not sell or let homes and we are not a party to any deal. We are not an agent, a bank, a notary or a valuer either. Any agreement is between you and the person who placed the listing.

## Your account

- An account is opened with a phone number and an SMS code. Use your own number.
- Do not give your code or password to anyone. What is done from your account counts as done by you.
- If you notice someone else has logged in, end that session in your account and write to us.
- We may close an account that breaks the rules seriously or repeatedly.

## Rules for listings

- The home exists and you have the right to sell or let it.
- The price, area, floor and address are correct.
- The photos show this home and you have the right to publish them.
- One home, one listing. Close it once the home is sold or let.
- No insults, discrimination or advertising for other sites.

Every listing is checked before it is published. If it does not fit the rules we return it and say why. Up to 5 listings at a time are free, and a listing stays up for 30 days.

## Paid services

- You top up your balance with Payme or Click. VIP, TOP, Refresh and plans are paid from it.
- The price and duration are shown before you press the button. The service starts as soon as you pay.
- If a service fails because of our mistake, write to us from the help page. We will look into it, and if the mistake is confirmed, the money goes back to your balance.
- We try to get your listing seen by more people, but we do not guarantee a sale.
- Money given to support Darcha is a gift and brings no advantage in return.

## Messages and reviews

Only someone who contacted a seller through Darcha can review them. Write about your own experience and do not publish other people's personal details. We remove messages and reviews that contain insults, threats, lies or advertising.

## What we are not responsible for

The details in a listing are written by its owner. We check for visible mistakes, not whether the documents for a home are genuine. The "Verified" badge only means we have seen a document belonging to the person or agency. Before you hand over money, see the home, check the documents and go to a notary. The mortgage calculator gives an estimate, and the bank sets the exact terms.

## What data we keep

- **Account:** phone number, name, photo, what you wrote about yourself, chosen language.
- **Activity:** listings, messages, reviews, saved listings and searches, and whose numbers you opened.
- **Requests:** what you wrote in mortgage, advice, partnership and help requests.
- **Logins:** type of device, IP address and time. We need this to spot a stranger logging in.
- **Payments:** amount, time and status. Your card number never reaches us.
- **Verification documents:** kept in closed storage and opened only by the member of staff who checks them.

Location and device details that a phone writes into a photo are removed on upload.

## Who can see it

- Listings, the seller's name, photo, rating and reviews are public. The phone number in a listing is shown to people who are logged in and press the button.
- Darcha staff see your request. If you give separate consent, agents can see it too for 30 days. The full number is open only to agents with a paid plan. Without your consent agents do not see the request at all.
- The SMS service receives your phone number. Payme and Click receive the amount and the payment number. Map tiles are loaded from an outside service, which sees your browser's IP address.
- Data is given to state bodies only when the law requires it.

## Cookies

We use two cookies: one remembers that you are logged in, the other keeps your light or dark theme. There are no advertising cookies.

## Changing and deleting your data

You can change or delete your name, photo and listings in your account. To delete the whole account, or to ask what data we hold about you, write to us from the [help page](/help). Data may stay in backups for a short time after that. Payment records are kept for as long as accounting requires.

## If these terms change

The new text will appear on this page. If a change affects your rights, we will announce it here before it takes effect.

## Questions and complaints

Write to us with the form on the [help page](/help). If we cannot agree, the dispute is settled as the law provides.`,
  },
});
