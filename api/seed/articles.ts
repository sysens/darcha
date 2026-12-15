import type { ArticleCategory, L10n } from '../../shared/types.ts';

export interface SeedArticle { slug: string; category: ArticleCategory; cover: string; title: L10n; summary: L10n; body: L10n }

// Amaldagi qonun, tarif va foiz stavkalari ataylab yozilmagan: ular o'zgaradi, o'quvchi bank, notarius yoki kadastrdan aniqlaydi.
export const ARTICLES: SeedArticle[] = [
  {
    slug: 'uy-olishdan-oldin-hujjatlar', category: 'documents', cover: 'plan-3-1',
    title: { uz: 'Uy olishdan oldin qaysi hujjatlarni tekshirish kerak', ru: 'Какие документы проверить до покупки жилья', en: 'Which documents to check before you buy a home' },
    summary: {
      uz: "Zakalat berishdan oldin sotuvchidan nima so'rash va uni qayerda tekshirish haqida.",
      ru: 'Что попросить у продавца до задатка и где это проверить.',
      en: 'What to ask the seller for before paying a deposit, and where to verify it.',
    },
    body: {
      uz: `Uy yoqqan kuni zakalat berib yuborish oson. Keyin hujjatda muammo chiqsa, pulni qaytarib olish qiyin. Shuning uchun avval hujjat, keyin pul.

## Sotuvchidan so'raladigan narsalar

- Shaxsini tasdiqlovchi hujjat. Undagi ism mulk hujjatidagi ism bilan bir xil bo'lishi kerak.
- Mulk huquqini tasdiqlovchi hujjat: uy unga qanday o'tgan — sotib olinganmi, meros qolganmi, hadya qilinganmi.
- Kadastr hujjati va uyning rejasi.
- Agar egasi o'rniga boshqa odam kelsa — ishonchnoma. Uning muddati va sotish huquqi borligini notariusdan so'rang.

## Rejani uyning o'zi bilan solishtiring

Rejani qo'lingizga olib, xonama-xona yuring. Devor olib tashlanganmi, balkon xonaga qo'shilganmi, hovlida hujjatda yo'q xona qurilganmi? Farq bo'lsa, sotuvchidan bu o'zgarish rasmiylashtirilganini so'rang. Rasmiylashtirilmagan o'zgarish keyin sizning muammoingizga aylanadi.

## Egalar va ro'yxatda turganlar

Uyning bir nechta egasi bo'lishi mumkin. Er-xotin, voyaga yetmagan farzand yoki merosxo'rlarning roziligi kerakmi — buni notarius aytadi. Uyda kimlar ro'yxatda turganini va ular qachon chiqishini ham so'rang, javobni yozma kelishuvga kiriting.

## Taqiq va qarz

Uy garovda yoki xatlovda bo'lishi mumkin. Sotuvchining "hammasi toza" degani yetarli emas: rasmiy ma'lumotni kadastr organidan yoki notarius orqali oling. Kommunal to'lovlar bo'yicha qarz yo'qligini tasdiqlovchi so'nggi kvitansiyalarni ham ko'ring.

## Sotuvchi hujjat ko'rsatishni istamasa

"Uyda qolgan", "akam olib ketgan" degan javob bir marta bo'lishi mumkin. Ikkinchi marta ham shunday bo'lsa, boshqa uy qidiring. Halol sotuvchi hujjatni ko'rsatishga qarshi bo'lmaydi, nusxasida shaxsiy raqamlarini yopib qo'yishga esa haqli.

## Zakalat berishdan oldin

Yuqoridagi savollarga javob olinmaguncha zakalat bermang. Berganda esa tilxat yozing: kim kimga, qancha, qaysi uy uchun, bitim qachon bo'ladi va kelishuv buzilsa pul nima bo'ladi.

Tartib va kerakli hujjatlar ro'yxati o'zgarib turadi. Bitimdan oldin o'zingiz tanlagan notariusga borib, aynan shu uy bo'yicha nima kerakligini aniqlang. Bir soatlik maslahat keyingi bir yillik tashvishdan arzon.`,
      ru: `В день, когда квартира понравилась, легко сразу отдать задаток. Если потом всплывёт проблема в документах, вернуть деньги будет трудно. Поэтому сначала документы, потом деньги.

## Что попросить у продавца

- Удостоверение личности. Имя должно совпадать с именем в документе о праве собственности.
- Документ, по которому жильё перешло к продавцу: покупка, наследство или дарение.
- Кадастровый документ и план жилья.
- Доверенность, если вместо собственника пришёл другой человек. Срок доверенности и право на продажу уточните у нотариуса.

## Сверьте план с самим жильём

Возьмите план в руки и пройдите по комнатам. Не снесена ли стена, не присоединён ли балкон, нет ли во дворе пристройки, которой нет на бумаге? Если есть отличия, спросите, оформлены ли они. Неоформленная перепланировка после сделки станет вашей заботой.

## Собственники и прописанные

Собственников может быть несколько. Нужно ли согласие супруга, нужны ли бумаги на несовершеннолетних или наследников, скажет нотариус. Узнайте также, кто прописан в квартире и когда эти люди выпишутся, и внесите ответ в письменную договорённость.

## Запреты и долги

Жильё может быть в залоге или под арестом. Слов «всё чисто» мало: официальные сведения получают в кадастровом органе или через нотариуса. Посмотрите и последние квитанции, чтобы убедиться, что долгов за коммунальные услуги нет.

## Если продавец не хочет показывать документы

Ответ «забыл дома» или «забрал брат» может прозвучать один раз. Если он повторился, ищите другое жильё. Честный продавец покажет документы, хотя на копии вправе закрыть личные номера.

## Перед задатком

Не отдавайте задаток, пока не получили ответы на эти вопросы. Когда отдаёте, составьте расписку: кто, кому, сколько, за какое жильё, когда сделка и что будет с деньгами, если она сорвётся.

Порядок и список документов меняются. До сделки сходите к нотариусу, которого выбрали сами, и уточните, что нужно именно по этому адресу. Час консультации обойдётся дешевле, чем год разбирательств.`,
      en: `On the day you fall for a flat it is easy to hand over a deposit. If a paperwork problem turns up later, getting that money back is hard. So check the documents first and pay second.

## What to ask the seller for

- Proof of identity. The name has to match the name on the ownership document.
- The document that shows how the seller got the property: a purchase, an inheritance or a gift.
- The cadastral document and the floor plan.
- A power of attorney if someone other than the owner is selling. Ask a notary whether it is still valid and whether it covers a sale.

## Compare the plan with the real rooms

Walk through the home with the plan in your hand. Has a wall been removed? Has the balcony become part of a room? Is there an extension in the yard that is not on paper? If something differs, ask whether the change was registered. After the sale an unregistered alteration is your problem.

## Owners and registered residents

A property can have several owners. A notary will tell you whether a spouse has to consent and what is needed for children or heirs. Find out who is registered at the address and when they will leave, and put the answer into your written agreement.

## Restrictions and debts

The home may be pledged to a bank or frozen. A verbal "everything is clean" is not enough. Get official information from the cadastre office or through a notary. Look at the latest utility receipts too, to be sure there are no unpaid bills.

## If the seller will not show the documents

"I left them at home" can happen once. If it happens twice, look for another home. An honest seller will show you the papers, though they may cover personal numbers on a copy.

## Before the deposit

Do not pay until these questions are answered. When you do pay, write a receipt: who pays whom, how much, for which property, when the sale will happen and what happens to the money if it falls through.

Procedures and document lists change. Visit a notary you chose yourself before the sale and ask what this particular address requires. An hour of advice costs less than a year of disputes.`,
    },
  },
  {
    slug: 'bitim-kuni-qanday-otadi', category: 'documents', cover: 'office-1',
    title: { uz: 'Bitim kuni: pul, imzo va kalit tartibi', ru: 'День сделки: деньги, подпись и ключи по порядку', en: 'Closing day: money, signatures and keys in order' },
    summary: {
      uz: "Notarius oldida shoshib qolmaslik uchun bitim kunini oldindan rejalashtiring.",
      ru: 'Как спланировать день сделки, чтобы не решать всё на ходу у нотариуса.',
      en: 'Plan the day of the sale so you are not making decisions in the notary’s waiting room.',
    },
    body: {
      uz: `Bitim kuni ko'p odam asabiylashadi: bir tomonda katta pul, bir tomonda imzo. Tartibni oldindan kelishib olsangiz, kun tinch o'tadi.

## Bir necha kun oldin

- Notarius bilan vaqtni kelishing va ikki tomon olib keladigan hujjatlar ro'yxatini yozib oling.
- Shartnoma loyihasini oldindan so'rab, uyda o'qing. Tushunmagan joyingizni belgilab qo'ying.
- Shartnomadagi manzil, maydon va narx kelishuvga mos ekanini tekshiring.
- Soliq, boj va notarius xizmati qancha turishini hamda kim to'lashini aniqlang. Miqdorni notariusning o'zidan so'rang, chunki u o'zgaradi.

## Pulni qanday berish kerak

Katta naqd pulni ko'tarib yurish xavfli, sanash ham vaqt oladi. Bankingizdan qanday xavfsiz usullar borligini so'rang: hisobdan hisobga o'tkazish, hisobvaraqda vaqtincha saqlash yoki seyf. Qaysi usul tanlanmasin, pul qachon va qaysi hujjatdan keyin o'tishini yozma kelishing.

Sotuvchi "shartnomaga kamroq summa yozaylik" desa, rozi bo'lmang. Bitim bekor bo'lsa, yozilganidan ortiq summani qaytarib olish juda qiyin bo'ladi.

## Yoningizda kim bo'lsin

Ishonchli odamingizni birga olib boring. Siz shartnomani o'qiyotganda u pul va hujjatlarga qarab turadi. Yosh bolalarni uyda qoldirgan ma'qul: rasmiylashtirish bir necha soat cho'zilishi mumkin.

## Imzo oldidan

Shartnomani oxirigacha o'qing. Shoshiltirishlariga yo'l qo'ymang. Ism, hujjat raqami va manzildagi bitta noto'g'ri harf ham keyin ovoragarchilik keltiradi. Savolingiz bo'lsa, imzodan oldin bering va notariusdan tushuntirib berishini so'rang.

## Kalit va topshirish hujjati

Uyni qabul qilganda qisqa dalolatnoma tuzing:

1. Elektr, gaz va suv hisoblagichlarining ko'rsatkichi, suratga olib.
2. Qoladigan mebel va texnika ro'yxati.
3. Nechta kalit berilgani.
4. Sotuvchi qachon to'liq ko'chib chiqishi.

## Bitimdan keyin

Mulk huquqi davlat ro'yxatidan o'tganini tekshirmaguncha ish tugadi deb hisoblamang. Keyin kommunal shartnomalarni o'z nomingizga o'tkazing va qulfni almashtiring. Barcha tilxat va shartnomalarni suratga olib, asl nusxasini bitta papkada saqlang.`,
      ru: `В день сделки нервничают почти все: с одной стороны большие деньги, с другой подпись. Если договориться о порядке заранее, день пройдёт спокойно.

## За несколько дней

- Договоритесь с нотариусом о времени и запишите, какие документы приносит каждая сторона.
- Попросите проект договора и прочитайте его дома. Отметьте непонятные места.
- Проверьте, что адрес, площадь и цена совпадают с вашей договорённостью.
- Узнайте, сколько стоят налоги, сборы и услуги нотариуса и кто их платит. Сумму спросите у самого нотариуса, потому что она меняется.

## Как передать деньги

Носить крупную сумму наличными опасно, а пересчитывать долго. Спросите в своём банке о безопасных способах: перевод со счёта на счёт, временное хранение денег на счёте или ячейка. Какой бы способ вы ни выбрали, письменно зафиксируйте, когда и после какого документа деньги переходят продавцу.

Если продавец предлагает указать в договоре меньшую сумму, не соглашайтесь. Если сделку отменят, вернуть больше, чем указано в договоре, будет очень трудно.

## Кого взять с собой

Приходите с человеком, которому доверяете. Пока вы читаете договор, он присмотрит за деньгами и документами. Маленьких детей лучше оставить дома: оформление может занять несколько часов.

## Перед подписью

Прочитайте договор до конца и не давайте себя торопить. Одна неверная буква в имени, номере документа или адресе потом обернётся хлопотами. Вопросы задавайте до подписи и попросите нотариуса всё объяснить.

## Ключи и акт передачи

При приёме жилья составьте короткий акт:

1. Показания счётчиков света, газа и воды с фотографиями.
2. Список мебели и техники, которая остаётся.
3. Сколько ключей передано.
4. Дата, когда продавец окончательно съедет.

## После сделки

Не считайте дело законченным, пока не убедитесь, что право собственности зарегистрировано. Затем переоформите договоры на коммунальные услуги и смените замок. Сфотографируйте все расписки и договоры, а оригиналы храните в одной папке.`,
      en: `Almost everyone is nervous on the day of the sale. There is a lot of money on one side and a signature on the other. Agreeing on the order beforehand makes the day calm.

## A few days before

- Fix a time with the notary and write down which documents each side brings.
- Ask for the draft contract and read it at home. Mark anything you do not understand.
- Check that the address, the area and the price match what you agreed.
- Find out what taxes, fees and the notary's service cost and who pays them. Ask the notary for the amounts, because they change.

## How to hand over the money

Carrying a large sum in cash is risky, and counting it takes time. Ask your bank what safe options it offers: a transfer between accounts, holding the money in an account for a while, or a safe deposit box. Whichever you choose, put in writing when the money passes to the seller and after which document.

If the seller suggests writing a lower price in the contract, refuse. If the sale is cancelled, getting back more than the written amount will be very hard.

## Who to bring

Come with someone you trust. While you read the contract, they can watch the money and the papers. Leave small children at home, because the paperwork can take several hours.

## Before you sign

Read the contract to the end and do not let anyone rush you. One wrong letter in a name, a document number or an address means trouble later. Ask your questions before signing, and ask the notary to explain anything unclear.

## Keys and the handover note

When you take over the home, write a short handover note:

1. Electricity, gas and water meter readings, with photos.
2. A list of furniture and appliances that stay.
3. The number of keys you received.
4. The date by which the seller will have moved out completely.

## After the sale

Do not treat the purchase as finished until you have confirmed that your ownership is registered. Then move the utility contracts to your name and change the lock. Photograph every receipt and contract, and keep the originals in one folder.`,
    },
  },
  {
    slug: 'annuitet-tolov-hisobi', category: 'mortgage', cover: 'living-4',
    title: { uz: "Ipotekada oylik to'lov qanday hisoblanadi: misol bilan", ru: 'Как считается ежемесячный платёж по ипотеке: разбор на примере', en: 'How a monthly mortgage payment is worked out, with an example' },
    summary: {
      uz: "Annuitet formulasi, birinchi oylarda nega asosiy qarz sekin kamayishi va muddat ortiqcha to'lovga qanday ta'sir qilishi.",
      ru: 'Формула аннуитета, почему долг сначала уменьшается медленно и как срок влияет на переплату.',
      en: 'The annuity formula, why the debt shrinks slowly at first and how the term changes the total cost.',
    },
    body: {
      uz: `Ko'p banklar ipotekani annuitet usulida beradi: har oy bir xil summa to'laysiz. Summa bir xil, lekin ichidagi tarkib har oy o'zgaradi.

## Formula

**To'lov = K × r ÷ (1 − (1 + r)^−n)**

- K — kredit summasi.
- r — oylik foiz: yillik stavka ÷ 12.
- n — oylar soni.

## Misol

Raqamlar hisobni ko'rsatish uchun o'ylab topilgan, bu hech bir bankning taklifi emas. Kredit 300 000 000 so'm, yillik stavka 18%, muddat 10 yil.

- r = 0,18 ÷ 12 = 0,015
- n = 120
- Oylik to'lov ≈ 5 405 600 so'm

Birinchi oyda foiz: 300 000 000 × 0,015 = 4 500 000 so'm. Demak, asosiy qarzga atigi 905 600 so'm tushadi. Ikkinchi oyda qarz sal kamaygani uchun foiz ham 4 486 400 so'mga tushadi, asosiy qarzga esa ko'proq qoladi. Muddat oxirida aksincha: to'lovning deyarli hammasi asosiy qarzga ketadi. O'zingiz tekshirmoqchi bo'lsangiz, jadval dasturidagi PMT funksiyasi aynan shu formulani hisoblaydi.

## Muddat nimani o'zgartiradi

O'sha kreditni 15 yilga olsak, oylik to'lov taxminan 4 831 300 so'm bo'ladi. Oyiga 574 300 so'm yengil. Lekin jami to'langan pul:

- 10 yilda — taxminan 648,7 million so'm,
- 15 yilda — taxminan 869,6 million so'm.

Oyma-oy yengillik uchun 220 million so'mdan ko'proq qo'shimcha to'lanadi.

## Muddatidan oldin to'lash

Dastlabki yillarda qo'shimcha to'langan pul eng ko'p foyda beradi, chunki keyingi barcha oylarning foizi kamaygan qarzdan hisoblanadi. Bankdan so'rang: muddatidan oldin to'lash uchun to'lov bormi, qo'shimcha summa muddatni qisqartiradimi yoki oylik to'lovni kamaytiradimi.

## Bankka boradigan savollar

1. Stavka butun muddatga o'zgarmasmi?
2. Sug'urta, baholash va boshqa xarajatlar qancha?
3. To'lov kechiksa, qancha jarima hisoblanadi?
4. To'liq to'lov jadvalini berasizmi?

Saytdagi kalkulyator taxminiy raqam beradi. Yakuniy stavka va shartlarni faqat bankdan yozma ravishda oling.`,
      ru: `Многие банки выдают ипотеку с аннуитетным платежом: каждый месяц вы платите одинаковую сумму. Сумма не меняется, но её состав каждый месяц другой.

## Формула

**Платёж = K × r ÷ (1 − (1 + r)^−n)**

- K — сумма кредита.
- r — месячный процент: годовая ставка ÷ 12.
- n — число месяцев.

## Пример

Цифры придуманы, чтобы показать расчёт, это не предложение какого-либо банка. Кредит 300 000 000 сумов, ставка 18% годовых, срок 10 лет.

- r = 0,18 ÷ 12 = 0,015
- n = 120
- Ежемесячный платёж ≈ 5 405 600 сумов

Проценты за первый месяц: 300 000 000 × 0,015 = 4 500 000 сумов. Значит, в счёт долга уходит всего 905 600 сумов. Во втором месяце долг чуть меньше, проценты снижаются до 4 486 400 сумов, и на долг остаётся больше. К концу срока всё наоборот: почти весь платёж гасит сам долг. Проверить расчёт можно самому: функция ПЛТ (PMT) в любой программе с таблицами считает по этой же формуле.

## Что меняет срок

Если взять тот же кредит на 15 лет, платёж составит около 4 831 300 сумов. Это на 574 300 сумов в месяц легче. Но всего будет выплачено:

- за 10 лет — около 648,7 миллиона сумов,
- за 15 лет — около 869,6 миллиона сумов.

За облегчение каждого месяца придётся доплатить больше 220 миллионов сумов.

## Досрочное погашение

Дополнительные деньги в первые годы дают наибольшую выгоду, потому что проценты за все следующие месяцы считаются с меньшего долга. Спросите в банке, есть ли комиссия за досрочное погашение и что изменится после взноса: срок или размер платежа.

## Вопросы для банка

1. Ставка не меняется весь срок?
2. Сколько стоят страховка, оценка и другие расходы?
3. Какой штраф начисляют за просрочку?
4. Дадите ли вы полный график платежей?

Калькулятор на сайте даёт приблизительную цифру. Окончательную ставку и условия берите только в банке и в письменном виде.`,
      en: `Many banks offer mortgages with an annuity payment: you pay the same amount every month. The amount stays the same, but what it consists of changes each time.

## The formula

**Payment = K × r ÷ (1 − (1 + r)^−n)**

- K is the loan amount.
- r is the monthly rate: the yearly rate ÷ 12.
- n is the number of months.

## An example

These figures are made up to show the arithmetic; they are not an offer from any bank. The loan is 300,000,000 soum, the yearly rate is 18% and the term is 10 years.

- r = 0.18 ÷ 12 = 0.015
- n = 120
- Monthly payment ≈ 5,405,600 soum

Interest for the first month is 300,000,000 × 0.015 = 4,500,000 soum. So only 905,600 soum goes towards the debt. In the second month the debt is slightly smaller, interest drops to 4,486,400 soum and a little more goes to the debt. Near the end it is the other way round and almost the whole payment reduces the debt. You can check the figures yourself, since the PMT function in any spreadsheet uses this same formula.

## What the term changes

Take the same loan for 15 years and the payment is about 4,831,300 soum. That is 574,300 soum a month lighter. The totals look different:

- over 10 years you pay about 648.7 million soum,
- over 15 years you pay about 869.6 million soum.

The easier month costs more than 220 million soum extra.

## Paying early

Extra money helps most in the first years, because interest for every later month is calculated on a smaller debt. Ask the bank whether it charges for early repayment, and whether the extra sum shortens the term or lowers the payment.

## Questions for the bank

1. Is the rate fixed for the whole term?
2. How much are insurance, valuation and other costs?
3. What is the penalty for a late payment?
4. Can I have the full payment schedule?

The calculator on this site gives an estimate. Take the final rate and terms only from the bank, in writing.`,
    },
  },
  {
    slug: 'ipoteka-oldidan-oila-byudjeti', category: 'mortgage', cover: 'kitchen-3',
    title: { uz: 'Ipoteka olishdan oldin byudjetni sinab ko\'ring', ru: 'Проверьте бюджет до того, как брать ипотеку', en: 'Test your budget before you take a mortgage' },
    summary: {
      uz: "Uch oylik sinov, zaxira pul va bankka borishdan oldin hisoblanadigan xarajatlar.",
      ru: 'Трёхмесячная проверка, запас денег и расходы, которые стоит посчитать до банка.',
      en: 'A three-month trial, an emergency fund and the costs to count before visiting a bank.',
    },
    body: {
      uz: `Bank sizga qancha kredit berishini hisoblaydi. Bu oilangiz qancha to'lay olishi bilan bir xil narsa emas. Ikkinchisini faqat o'zingiz bilasiz.

## Uch oylik sinov

Taxminiy oylik to'lovni hisoblang. Hozir ijarada tursangiz, undan ijara haqini ayiring. Qolgan farqni uch oy davomida har maosh kuni alohida hisobga o'tkazing va unga tegmang.

Uch oydan keyin ikki savolga javob bering: biror marta o'sha puldan oldingizmi? Nimadan voz kechdingiz va bunga yillab chidaysizmi? Sinov qiyin o'tgan bo'lsa, summani kamaytirish yoki ko'proq yig'ish kerak. O'tgan bo'lsa, qo'lingizda boshlang'ich to'lovga qo'shimcha pul ham bor.

## Zaxira alohida tursin

Hamma jamg'armani boshlang'ich to'lovga sarflamang. Ish yo'qolishi yoki kasallik to'lov jadvalini to'xtatmaydi. Kamida bir necha oylik xarajat va kredit to'loviga yetadigan pul alohida tursin. Uni kundalik xarajat kartasidan boshqa joyda saqlang, aks holda sezilmay sarflanib ketadi.

## Uyning narxidan tashqari xarajatlar

- baholash, sug'urta va hujjat rasmiylashtirish;
- ta'mir va mebel, ayniqsa yangi qurilgan uyda;
- ko'chish;
- kommunal to'lovlar va uyni boshqarish badali;
- mulk solig'i.

Bu ro'yxatdagi har bir qatorga raqam yozing. Aniq summani bank, sug'urta kompaniyasi va quruvchidan so'rang. Noma'lum bo'lsa, ko'proq yozgan ma'qul.

## Daromadga ehtiyotkor qarang

Hisobga faqat doimiy daromadni kiriting. Mukofot, qo'shimcha ish va qarindosh yordamini alohida yozing: ular bo'lsa, yaxshi, lekin jadval ularga bog'lanmasin. Daromadingiz bir valyutada, kredit boshqasida bo'lsa, kurs o'zgarganda nima bo'lishini ham hisoblang.

## Oilada gaplashing

Kim qancha to'laydi, birov ishsiz qolsa nima qilasiz, yana necha yil shu shaharda yashamoqchisiz? Bu savollarni imzodan oldin muhokama qilgan osonroq.

Byudjet tayyor bo'lgach, kamida uchta bankdan to'lov jadvalini yozma oling va bir xil summa, bir xil muddat bo'yicha solishtiring. Reklamadagi stavkaga emas, jadvalning pastidagi jami summaga qarang.`,
      ru: `Банк посчитает, сколько готов вам дать. Это не то же самое, что сумма, которую семья сможет платить. Второе знаете только вы.

## Проверка на три месяца

Посчитайте примерный ежемесячный платёж. Если сейчас снимаете жильё, вычтите из него аренду. Оставшуюся разницу три месяца подряд в день зарплаты переводите на отдельный счёт и не трогайте.

Через три месяца ответьте на два вопроса. Брали ли вы хоть раз деньги с этого счёта? От чего отказались и готовы ли жить так годами? Если было тяжело, уменьшите сумму кредита или копите дольше. Если справились, у вас уже есть прибавка к первому взносу.

## Запас держите отдельно

Не отдавайте в первый взнос все накопления. Потеря работы или болезнь не останавливают график платежей. Пусть отдельно лежит сумма хотя бы на несколько месяцев расходов вместе с платежом по кредиту. Держите её не на той карте, с которой платите каждый день, иначе она незаметно разойдётся.

## Расходы помимо цены жилья

- оценка, страховка и оформление документов;
- ремонт и мебель, особенно в новостройке;
- переезд;
- коммунальные платежи и взнос за обслуживание дома;
- налог на имущество.

Напишите сумму напротив каждой строки. Точные цифры спросите в банке, страховой компании и у застройщика. Если точно неизвестно, лучше записать больше.

## Осторожно с доходом

Считайте только постоянный доход. Премии, подработку и помощь родных запишите отдельно: хорошо, если они будут, но график не должен от них зависеть. Если доход в одной валюте, а кредит в другой, посчитайте, что будет при изменении курса.

## Поговорите в семье

Кто сколько платит? Что делать, если кто-то останется без работы? Сколько лет вы ещё хотите жить в этом городе? Обсудить это до подписи проще.

Когда бюджет готов, возьмите письменный график хотя бы в трёх банках и сравните их при одинаковой сумме и одинаковом сроке. Смотрите не на ставку в рекламе, а на общую сумму внизу графика.`,
      en: `A bank works out how much it is willing to lend you. That is not the same as how much your family can pay. Only you know the second number.

## A three-month trial

Estimate the monthly payment. If you rent now, subtract your rent from it. Move the difference to a separate account every payday for three months and leave it there.

After three months answer two questions. Did you ever take money from that account? What did you give up, and could you live like that for years? If it was hard, borrow less or save longer. If it worked, you already have something to add to the down payment.

## Keep the reserve separate

Do not put all your savings into the down payment. Losing a job or falling ill does not pause the payment schedule. Keep aside enough for at least several months of expenses, including the loan payment. Do not keep it on the card you use every day, or it will quietly disappear.

## Costs on top of the price

- valuation, insurance and paperwork;
- renovation and furniture, especially in a new building;
- moving;
- utilities and the building maintenance fee;
- property tax.

Write a number next to every line. Ask the bank, the insurer and the developer for exact figures. When you are unsure, write the higher number.

## Be careful with income

Count only regular income. List bonuses, side jobs and help from relatives separately. They are welcome when they come, but the schedule should not depend on them. If you earn in one currency and borrow in another, work out what happens when the exchange rate moves.

## Talk at home

Who pays how much? What will you do if one of you loses a job? How many more years do you want to live in this city? These questions are easier to discuss before signing.

Once the budget is ready, get a written payment schedule from at least three banks and compare them for the same amount and the same term. Look at the total at the bottom of the schedule, not at the rate in the advert.`,
    },
  },
  {
    slug: 'uyni-korganda-nimaga-qarash', category: 'advice', cover: 'panel-0-day',
    title: { uz: "Uyni ko'rganda nimalarga qarash kerak", ru: 'На что смотреть при просмотре квартиры', en: 'What to look at when you view a home' },
    summary: {
      uz: "Yarim soatlik ko'rik uchun oddiy tartib: hovli, yo'lak, devor, suv, shovqin va qo'shnilar.",
      ru: 'Простой порядок на полчаса: двор, подъезд, стены, вода, шум и соседи.',
      en: 'A simple half-hour routine: the yard, the entrance, walls, water, noise and neighbours.',
    },
    body: {
      uz: `Chiroyli mebel va yangi oboyga qarab qolish oson. Quyidagi tartib ko'zni muhim joylarga qaratadi. Yoningizga telefon, zaryadlovchi va kichik fonar oling.

## Uyga kirishdan oldin

Yigirma daqiqa erta keling. Hovlini aylaning: mashina qo'yishga joy bormi, axlat idishlari qayerda, bolalar maydonchasi qanday ahvolda? Yo'lakda namlik hidi, yerto'ladan kelayotgan suv yoki yorilgan devor bormi? Liftda bir marta chiqib tushing.

## Devor, shift va pol

- Shift burchaklari va deraza ostida sariq dog' — suv oqqanining belgisi.
- Mebel orqasini va shkaf ichini fonar bilan ko'ring, mog'or ko'pincha o'sha yerda.
- Yangi bo'yalgan bitta joy bo'lsa, nega aynan o'sha joy bo'yalganini so'rang.
- Eshiklar o'zicha ochilib yopilsa, pol yoki devor qiyshaygan bo'lishi mumkin.
- Birinchi qavatda poldan sovuq yoki nam kelmayaptimi, qo'lingizni tegizib ko'ring.

## Suv, elektr, isitish

Oshxona va hammomdagi jo'mraklarni birga oching: bosim qanchaga tushadi? Issiq suv necha daqiqada keladi? Hojatxona bakini tushiring. Zaryadlovchini har xonadagi rozetkaga tiqib ko'ring. Qishda uy qanday isishini va o'tgan qishdagi to'lovni so'rang.

## Yorug'lik va shovqin

Derazalarni oching va bir daqiqa jim turing. Yo'l, bozor, maktab qo'ng'irog'i eshitiladimi? Oftob qaysi tomondan tushadi? Yoqqan uyga kunning boshqa vaqtida yana bir bor keling: kechqurun hovli va qo'shnilar boshqacha bo'ladi.

## Qo'shnidan so'rang

Yo'lakda uchragan qo'shni sotuvchi aytmagan narsani aytadi. Suv o'chib turadimi, tom oqadimi, tepada kim yashaydi — uchta savol yetarli.

## Qaror shu yerda qabul qilinmaydi

Har bir uydan keyin uchta yaxshi va uchta yomon tomonini yozib qo'ying, ruxsat bilan suratga oling. Besh-olti uydan keyin ular aralashib ketadi. "Bugun hal qiling, yana bir xaridor bor" degan gap shoshilish uchun sabab emas.

Jiddiy ta'mir yoki yoriqlar ko'rsangiz, narxni kelishishdan oldin quruvchi ustani olib borib ko'rsating.`,
      ru: `Легко засмотреться на красивую мебель и новые обои. Этот порядок помогает обратить внимание на важное. Возьмите с собой телефон, зарядку и небольшой фонарик.

## До того как войти

Приходите на двадцать минут раньше. Обойдите двор: есть ли где поставить машину, где стоят мусорные баки, в каком состоянии детская площадка? В подъезде проверьте, не пахнет ли сыростью, нет ли воды в подвале и трещин в стенах. Один раз прокатитесь на лифте.

## Стены, потолок и пол

- Жёлтые пятна в углах потолка и под окнами говорят о протечках.
- Посветите фонариком за мебель и внутрь шкафов: плесень чаще всего там.
- Если свежей краской покрыт только один участок, спросите почему.
- Если двери сами открываются или закрываются, пол или стена могли просесть.
- На первом этаже потрогайте пол рукой: не тянет ли холодом или сыростью.

## Вода, электричество, отопление

Откройте краны на кухне и в ванной одновременно. Насколько падает напор? Через сколько минут идёт горячая вода? Спустите воду в туалете. Проверьте зарядкой розетки в каждой комнате. Спросите, как квартира прогревается зимой и сколько платили прошлой зимой.

## Свет и шум

Откройте окна и минуту постойте молча. Слышны ли дорога, рынок, школьный звонок? С какой стороны светит солнце? В понравившуюся квартиру придите ещё раз в другое время: вечером двор и соседи выглядят иначе.

## Спросите соседа

Сосед, которого вы встретите в подъезде, расскажет то, о чём промолчал продавец. Хватит трёх вопросов: отключают ли воду, течёт ли крыша, кто живёт сверху.

## Решение принимают не на месте

После каждого просмотра запишите три плюса и три минуса и с разрешения сделайте фотографии. После пяти или шести квартир они перепутаются. Фраза «решайте сегодня, есть ещё покупатель» не повод спешить.

Если видите трещины или нужен серьёзный ремонт, приведите строителя до разговора о цене.`,
      en: `Nice furniture and new wallpaper catch the eye. This routine points you at what matters. Bring your phone, a charger and a small torch.

## Before you go in

Arrive twenty minutes early and walk around the yard. Is there somewhere to park? Where are the bins? What state is the playground in? In the entrance, check for a damp smell, water in the basement and cracks in the walls. Ride the lift once.

## Walls, ceiling and floor

- Yellow stains in ceiling corners or under windows are a sign of leaks.
- Shine the torch behind furniture and inside wardrobes, where mould usually hides.
- If only one patch has fresh paint, ask why.
- Doors that swing open or shut by themselves may mean the floor or a wall has moved.
- On the ground floor, touch the floor with your hand and feel for cold or damp.

## Water, electricity and heating

Open the kitchen and bathroom taps together. How far does the pressure drop? How long until hot water comes? Flush the toilet. Try your charger in a socket in every room. Ask how the home heats up in winter and what last winter's bills were.

## Light and noise

Open the windows and stand quietly for a minute. Can you hear a road, a market or a school bell? Which side does the sun come from? If you like the place, come back at another time of day. The yard and the neighbours are different in the evening.

## Ask a neighbour

Someone you meet in the entrance will tell you what the seller did not. Three questions are enough: does the water get cut off, does the roof leak, and who lives upstairs?

## Do not decide on the spot

After every viewing write down three good points and three bad ones, and take photos if you are allowed to. After five or six flats they blur together. "Decide today, there is another buyer" is not a reason to hurry.

If you see cracks or expect major repairs, bring a builder before you discuss the price.`,
    },
  },
  {
    slug: 'xavfsiz-ijara', category: 'advice', cover: 'bedroom-4',
    title: { uz: 'Ijaraga uy olish: aldanib qolmaslik uchun', ru: 'Как снять жильё и не попасть на обман', en: 'Renting a home without getting cheated' },
    summary: {
      uz: "Ko'rmasdan pul yubormang, egasini tekshiring, shartnoma va qabul qilish ro'yxatini yozing.",
      ru: 'Не платите до просмотра, проверьте хозяина, запишите условия и состояние квартиры.',
      en: 'Never pay before a viewing, check the owner, and write down the terms and the condition.',
    },
    body: {
      uz: `Ijarada eng ko'p uchraydigan aldov oddiy: arzon narx, chiroyli surat va "joyni band qilish uchun pul tashlab turing". Uyni ko'rmasdan va egasini tekshirmasdan hech kimga pul o'tkazmang.

## Ogohlantiruvchi belgilar

- Narx shu hududdagi o'xshash uylardan ancha past.
- Egasi "safardaman" deydi va kalitni pochta orqali yuborishni taklif qiladi.
- Uyni ko'rsatishdan oldin oldindan to'lov so'raydi.
- Sizdan SMS kod yoki karta ma'lumotini so'raydi. Bunday kodni hech kimga aytmang.

Bunday e'londa «Shikoyat qilish» tugmasini bosing, shunda boshqalar aldanib qolmaydi.

## Kim bilan gaplashyapsiz

Uchrashuvda egasidan shaxsini va uyga egalik huquqini tasdiqlovchi hujjatni ko'rsatishni so'rang. Ismlar mos kelsin. Uyni qarindoshi yoki vositachi topshirayotgan bo'lsa, unga bunday huquq berilganini ko'rsatsin. Vositachi haqini kim, qancha va qachon to'lashini oldindan aniqlang.

## Shartnomada nima bo'lishi kerak

1. Tomonlar, manzil va ijara muddati.
2. Oylik to'lov, qaysi kuni va qanday usulda to'lanishi.
3. Kommunal to'lovlarni kim to'lashi.
4. Garov puli, u qachon va qaysi holatda qaytarilishi.
5. Narxni o'zgartirish va shartnomani bekor qilish uchun necha kun oldin ogohlantirish.
6. Mayda va katta ta'mir kimning bo'ynida.

Shartnomani ro'yxatdan o'tkazish tartibini soliq idorasi yoki notariusdan so'rang.

## Kalit olgan kuni

Egasi bilan birga uyni aylaning. Mebel va texnika ro'yxatini yozing, har birining holatini suratga oling, hisoblagich ko'rsatkichlarini yozib qo'ying. Tirnalgan polni hozir yozmasangiz, ketayotganda sizdan undirishlari mumkin. Ro'yxatga ikkala tomon imzo qo'ysin.

## To'lovdan iz qolsin

Pulni o'tkazma orqali to'lang yoki har safar tilxat oling. Unda sana, summa va qaysi oy uchunligi yozilsin. Chiqib ketayotganda ham xuddi shu ro'yxat bo'yicha uyni topshiring va garov puli qaytarilganini yozma qayd eting.

Birgalikda ijaraga olsangiz, kim qancha to'lashi va biri ketib qolsa nima bo'lishini o'zaro ham yozib oling.`,
      ru: `Самый частый обман при аренде прост: низкая цена, красивые фото и просьба «переведите деньги, чтобы я придержал квартиру». Не платите никому, пока не увидели жильё и не проверили хозяина.

## Тревожные признаки

- Цена намного ниже, чем у похожих квартир в этом районе.
- Хозяин говорит, что он в отъезде, и предлагает прислать ключи по почте.
- Предоплату просят до показа.
- У вас просят код из SMS или данные карты. Такой код нельзя называть никому.

На таком объявлении нажмите «Пожаловаться», чтобы не обманули других.

## С кем вы говорите

На встрече попросите показать документ, удостоверяющий личность, и документ о праве собственности. Имена должны совпадать. Если квартиру сдаёт родственник или посредник, пусть покажет, что ему дали такое право. Заранее выясните, кто, сколько и когда платит посреднику.

## Что должно быть в договоре

1. Стороны, адрес и срок аренды.
2. Ежемесячная плата, день и способ оплаты.
3. Кто платит за коммунальные услуги.
4. Залог, когда и при каких условиях его возвращают.
5. За сколько дней предупреждают о новой цене или расторжении.
6. Кто отвечает за мелкий и крупный ремонт.

О том, как зарегистрировать договор, спросите в налоговой или у нотариуса.

## В день получения ключей

Пройдите по квартире вместе с хозяином. Составьте список мебели и техники, сфотографируйте состояние каждой вещи, запишите показания счётчиков. Если не записать царапину на полу сейчас, при выезде её могут приписать вам. Список подписывают обе стороны.

## Оплата должна оставлять след

Платите переводом или каждый раз берите расписку с датой, суммой и месяцем. При выезде сдайте квартиру по тому же списку и письменно отметьте, что залог вернули.

Если снимаете жильё вместе с кем-то, запишите между собой, кто сколько платит и что делать, если один из вас съедет раньше.`,
      en: `The most common rental scam is simple: a low price, pretty photos and a request to "send some money so I can hold the flat". Do not pay anyone until you have seen the home and checked the owner.

## Warning signs

- The price is far below similar homes in the area.
- The owner claims to be travelling and offers to post the keys.
- You are asked for an advance before a viewing.
- Someone wants an SMS code or your card details. Never tell anyone such a code.

Press "Report" on a listing like this so that other people are not cheated.

## Who are you dealing with?

When you meet, ask to see the owner's identity document and proof of ownership. The names should match. If a relative or an agent is letting the home, ask them to show that they have the right to do it. Find out in advance who pays the agent, how much and when.

## What the contract should say

1. The parties, the address and the rental period.
2. The monthly rent, the payment day and the method.
3. Who pays the utilities.
4. The deposit, and when and on what conditions it is returned.
5. How many days' notice is needed to change the rent or end the contract.
6. Who is responsible for small repairs and for large ones.

Ask the tax office or a notary how to register the contract.

## The day you get the keys

Walk through the home together with the owner. List the furniture and appliances, photograph the condition of each item and write down the meter readings. A scratch on the floor that you do not record now may be charged to you when you leave. Both sides should sign the list.

## Leave a trace of every payment

Pay by transfer, or take a receipt each time with the date, the amount and the month. When you leave, hand the home back using the same list and note in writing that the deposit was returned.

If you share the rent with someone, agree in writing who pays what and what happens if one of you moves out early.`,
    },
  },
  {
    slug: 'narxni-kelishish', category: 'market', cover: 'living-2',
    title: { uz: 'Narxni qanday kelishish mumkin', ru: 'Как договориться о цене', en: 'How to negotiate the price' },
    summary: {
      uz: "Savdolashish uyni ko'rishdan oldin boshlanadi: taqqoslash, dalil va o'z chegarangiz.",
      ru: 'Торг начинается до просмотра: сравнение, доводы и собственный предел.',
      en: 'Negotiation starts before the viewing, with comparisons, evidence and a limit of your own.',
    },
    body: {
      uz: `"Ozgina tushib bering" degan iltimos kamdan-kam ishlaydi. Sotuvchiga narxni tushirish uchun sabab kerak. Sababni siz tayyorlaysiz.

## Uchrashuvdan oldin

O'sha hududdan, maydoni, qavati va holati yaqin bo'lgan besh-oltita e'lonni tanlang. Har birining bir kvadrat metr narxini hisoblang. E'londagi narx sotuvchining xohishi ekanini unutmang, haqiqiy bitim narxi boshqacha bo'lishi mumkin.

So'ng uchta raqam yozing: boshlang'ich taklifingiz, rozi bo'ladigan narxingiz va undan yuqori chiqmaydigan chegarangiz. Chegarani uyni ko'rishdan oldin belgilang, chunki uy yoqib qolgandan keyin u o'zi ko'tarilib ketadi. Ikki kishi borsangiz, narx haqida kim gapirishini ham oldindan kelishing.

## Sotuvchini tushuning

Oddiy savollar bering: nega sotyapsiz, qachon ko'chasiz, e'lon qachondan beri turibdi? Kimdir tezroq ko'chishni, kimdir pulni bir marta olishni xohlaydi. Ba'zan qulay muddat yoki tayyor pul narxdan ham muhimroq bo'ladi.

## Dalilni raqamga aylantiring

Kamchilikni aytish yetarli emas, uning narxini ayting:

- derazalarni almashtirish uchun ustadan olingan smeta;
- eski elektr simlarini yangilash xarajati;
- shu hovlidagi arzonroq e'lon.

"Uyingiz yomon" demang. "Uy menga yoqdi, lekin derazalarga shuncha ketadi, shuning uchun shu narxni taklif qilaman" deng. Hurmat bilan aytilgan gap suhbatni davom ettiradi.

## Suhbat paytida

Taklifni aytgach, jim turing. Darhol o'zingiz yon bersangiz, sotuvchi yana kutadi. Narx tushmasa, boshqa narsani so'rang: mebel qolsin, rasmiylashtirish xarajatini u to'lasin, ko'chish sanasi sizga qulay bo'lsin.

Boshqa xaridor haqidagi gap rost bo'lishi ham, bosim bo'lishi ham mumkin. Uni tekshira olmaysiz, shuning uchun chegarangizga qarab qaror qiling.

## Kelishganingizdan keyin

Og'zaki kelishuv ertasi kuni o'zgarishi mumkin. Narx, muddat, qoladigan jihozlar va zakalat shartlarini o'sha kuni yozib, ikkalangiz imzo qo'ying. Zakalat berishdan oldin hujjatlar tekshirilgan bo'lsin.

Kelisha olmasangiz, xayrlashib, raqamingizni qoldiring. Bir-ikki haftadan keyin sotuvchining o'zi qo'ng'iroq qilishi ham mumkin.`,
      ru: `Просьба «уступите немного» работает редко. Продавцу нужна причина снизить цену, и подготовить её должны вы.

## До встречи

Выберите пять или шесть объявлений в том же районе с похожей площадью, этажом и состоянием. Посчитайте цену квадратного метра в каждом. Помните, что цена в объявлении — это желание продавца, а цена реальной сделки может отличаться.

Затем запишите три числа: с чего начнёте, на что согласитесь и выше чего не пойдёте. Предел определите до просмотра, потому что после него, если жильё понравилось, он незаметно растёт. Если идёте вдвоём, заранее решите, кто говорит о цене.

## Поймите продавца

Задайте простые вопросы: почему продаёте, когда переезжаете, давно ли висит объявление? Одному важно быстрее уехать, другому получить деньги сразу. Иногда удобный срок или готовая сумма значат больше, чем цена.

## Переведите доводы в цифры

Мало назвать недостаток, назовите его цену:

- смета мастера на замену окон;
- стоимость новой проводки;
- более дешёвое объявление в том же дворе.

Не говорите «квартира плохая». Скажите: «Квартира мне нравится, но на окна уйдёт столько-то, поэтому предлагаю такую цену». После уважительных слов разговор продолжается.

## Во время разговора

Назвали предложение — помолчите. Если сразу уступить самому, продавец будет ждать ещё. Если цена не снижается, попросите другое: оставить мебель, взять на себя расходы по оформлению, выбрать удобную вам дату переезда.

Слова о другом покупателе могут быть правдой, а могут быть давлением. Проверить это нельзя, поэтому решайте, исходя из своего предела.

## Когда договорились

Устная договорённость назавтра может измениться. В тот же день запишите цену, сроки, что остаётся в квартире и условия задатка, и пусть распишутся оба. Документы к моменту задатка должны быть проверены.

Если не договорились, попрощайтесь и оставьте номер. Через неделю или две продавец может позвонить сам.`,
      en: `Asking a seller to "take a bit off" rarely works. A seller needs a reason to lower the price, and preparing that reason is your job.

## Before you meet

Pick five or six listings in the same area with a similar size, floor and condition. Work out the price per square metre for each. Remember that the price in a listing is what the seller hopes for. The price in a real sale may be different.

Then write down three numbers: your opening offer, the price you would accept and the limit you will not cross. Set the limit before the viewing, because once you like the place it creeps up. If two of you are going, agree beforehand who talks about the price.

## Understand the seller

Ask simple questions. Why are you selling? When are you moving? How long has the listing been up? One person wants to leave quickly, another wants all the money at once. Sometimes a convenient date or ready money matters more than the price.

## Turn arguments into numbers

Naming a fault is not enough. Name its cost:

- a tradesman's estimate for new windows;
- the cost of replacing old wiring;
- a cheaper listing in the same yard.

Do not say "your flat is bad". Say "I like the flat, but the windows will cost this much, so this is my offer". Respect keeps the conversation going.

## During the conversation

Make your offer and then stay quiet. If you give way at once, the seller will wait for more. If the price does not move, ask for something else: furniture that stays, the paperwork costs, a moving date that suits you.

Talk of another buyer may be true or may be pressure. You cannot check it, so decide by your own limit.

## Once you agree

A spoken agreement can change overnight. The same day, write down the price, the dates, what stays in the home and the deposit terms, and both sign it. The documents should already be checked before any deposit.

If you cannot agree, say goodbye and leave your number. The seller may call you in a week or two.`,
    },
  },
  {
    slug: 'elonlarni-togri-taqqoslash', category: 'market', cover: 'tower-1-day',
    title: { uz: "E'lonlarni to'g'ri taqqoslash: arzon uy rostdan arzonmi", ru: 'Как правильно сравнивать объявления: дешёвое ли оно на самом деле', en: 'Comparing listings properly: is the cheap one really cheap?' },
    summary: {
      uz: "Kvadrat metr narxi, ta'mir xarajati va har oylik to'lovlarni bitta jadvalga yig'ing.",
      ru: 'Соберите в одну таблицу цену метра, стоимость ремонта и ежемесячные расходы.',
      en: 'Put the price per square metre, repair costs and monthly bills into one table.',
    },
    body: {
      uz: `Ikkita uy: biri 52 000 dollar, ikkinchisi 58 000 dollar. Birinchisi arzondek ko'rinadi. Hisoblab ko'rgandan keyin xulosa teskari chiqishi mumkin.

## Bir xil o'lchovga keltiring

Narxni maydonga bo'ling. Misol uchun, 52 000 dollarlik uy 50 m² bo'lsa, bir metri 1 040 dollar. 58 000 dollarlik uy 60 m² bo'lsa, bir metri taxminan 967 dollar.

Maydon qanday o'lchanganini ham so'rang. Ba'zi e'lonlarda balkon va yerto'la qo'shib yozilgan bo'ladi. Faqat hujjatdagi maydonni oling.

## Ta'mirni qo'shing

Har bir uyga yashash mumkin bo'lguncha ketadigan pulni yozing: ta'mir, mebel, santexnika. Birinchi uyga 9 000 dollarlik ta'mir kerak, ikkinchisiga esa 1 000 dollar yetarli bo'lsa:

- birinchi uy — 61 000 dollar, bir metri 1 220 dollar;
- ikkinchi uy — 59 000 dollar, bir metri taxminan 983 dollar.

"Arzon" uy aslida qimmatroq chiqdi.

## Pulda ko'rinmaydigan farqlar

Quyidagilarga o'zingiz uchun 1 dan 5 gacha ball qo'ying:

- ish va maktabgacha yo'l, tirbandlik paytida;
- qavat, lift va oftob tomoni;
- hovli, avtoturargoh, shovqin;
- uyning yoshi va umumiy joylar holati.

Oilada har kim alohida ball qo'ysin, keyin solishtiring. Kim uchun nima muhimligi shunda bilinadi.

## Har oylik xarajat

Isitish, boshqaruv badali va qatnov xarajatini bir yilga ko'paytiring. Oyiga 40 dollar farq besh yilda 2 400 dollar bo'ladi.

## E'lonning o'ziga ham qarang

Uzoq turgan e'lon yomon uy degani emas, lekin so'rashga arziydi. Narx bir necha marta tushgan bo'lsa, sotuvchi kelishishga tayyor bo'lishi mumkin. Suratlar kam yoki faqat tashqaridan bo'lsa, ko'rmasdan xulosa qilmang.

## Amalda

Yoqqan e'lonlarni saqlab qo'ying, qidiruvni ham saqlang: yangi mos e'lon chiqsa, xabar keladi. Uch-to'rt nomzod qolguncha jadvalni to'ldiring, keyin faqat o'shalarni borib ko'ring. Bu yerdagi raqamlar misol uchun, o'z hududingizdagi narxni e'lonlardan o'zingiz hisoblang.`,
      ru: `Две квартиры: одна стоит 52 000 долларов, другая 58 000. Первая кажется дешевле. После расчёта вывод может оказаться обратным.

## Приведите к одной мере

Разделите цену на площадь. Например, если в квартире за 52 000 долларов 50 м², метр стоит 1 040 долларов. Если в квартире за 58 000 долларов 60 м², метр стоит около 967 долларов.

Спросите, как считали площадь. В некоторых объявлениях к ней прибавляют балкон и подвал. Берите только площадь из документов.

## Прибавьте ремонт

Запишите, сколько нужно вложить, чтобы можно было жить: ремонт, мебель, сантехника. Допустим, первой квартире нужен ремонт на 9 000 долларов, а второй хватит 1 000:

- первая — 61 000 долларов, метр по 1 220 долларов;
- вторая — 59 000 долларов, метр примерно по 983 доллара.

«Дешёвая» квартира оказалась дороже.

## Разница, которой не видно в цене

Поставьте каждому пункту свою оценку от 1 до 5:

- дорога до работы и школы в час пик;
- этаж, лифт и солнечная сторона;
- двор, парковка, шум;
- возраст дома и состояние общих помещений.

Пусть каждый в семье оценит отдельно, а потом сравните. Так станет понятно, что для кого важно.

## Ежемесячные расходы

Посчитайте за год отопление, взнос за обслуживание и проезд. Разница в 40 долларов в месяц за пять лет превращается в 2 400 долларов.

## Посмотрите и на само объявление

Если объявление висит давно, это не значит, что жильё плохое, но спросить стоит. Если цену снижали несколько раз, продавец, возможно, готов к торгу. Если фотографий мало или все они снаружи, не делайте выводов без просмотра.

## На практике

Сохраняйте подходящие объявления в избранное, а вместе с ними и сам поиск: о новых вариантах придёт уведомление. Заполняйте таблицу, пока не останется три или четыре кандидата, и смотреть поезжайте только их. Цифры здесь приведены для примера, цены в своём районе посчитайте по объявлениям сами.`,
      en: `Here are two flats. One costs 52,000 dollars, the other 58,000. The first looks cheaper. After some arithmetic the answer may be the opposite.

## Use the same measure

Divide the price by the area. If the 52,000 dollar flat has 50 m², a metre costs 1,040 dollars. If the 58,000 dollar flat has 60 m², a metre costs about 967 dollars.

Ask how the area was measured. Some listings add the balcony and the basement. Use only the area in the documents.

## Add the repairs

Write down what each home needs before you can live in it: renovation, furniture, plumbing. Say the first flat needs 9,000 dollars of work and the second only 1,000:

- the first comes to 61,000 dollars, or 1,220 dollars a metre;
- the second comes to 59,000 dollars, or about 983 dollars a metre.

The "cheap" flat turned out to be the more expensive one.

## Differences the price does not show

Give each of these your own score from 1 to 5:

- the trip to work and school at rush hour;
- the floor, the lift and which side gets the sun;
- the yard, parking and noise;
- the age of the building and the state of shared areas.

Let everyone in the family score separately and then compare. You will see what matters to whom.

## Monthly costs

Add up a year of heating, the maintenance fee and travel. A difference of 40 dollars a month becomes 2,400 dollars in five years.

## Look at the listing itself

A listing that has been up for a long time is not necessarily a bad home, but it is worth asking about. If the price has dropped several times, the seller may be ready to negotiate. If there are few photos, or only photos from outside, do not judge before a viewing.

## In practice

Save the listings you like to favourites, and save the search as well so that you are notified about new matches. Keep filling in the table until three or four candidates are left, and visit only those. The figures here are examples; work out prices for your own area from current listings.`,
    },
  },
  {
    slug: 'yangi-uyni-qabul-qilish', category: 'newbuilds', cover: 'tower-4-day',
    title: { uz: "Yangi qurilgan uy: shartnomadan kalitgacha ro'yxat", ru: 'Новостройка: список проверок от договора до ключей', en: 'New builds: a checklist from contract to keys' },
    summary: {
      uz: "Quruvchini tekshirish, shartnomadagi muhim bandlar va kvartirani qabul qilish kunidagi ishlar.",
      ru: 'Проверка застройщика, важные пункты договора и порядок приёмки квартиры.',
      en: 'Checking the developer, the contract clauses that matter and what to do on handover day.',
    },
    body: {
      uz: `Qurilayotgan uyda siz hali yo'q narsaga pul to'laysiz. Shuning uchun quruvchi va shartnomani tekshirish uyning o'zini ko'rishdan muhimroq.

## Quruvchini tekshirish

- Kompaniya oldin qurgan uylarga boring. Yo'lakda yashovchilardan uy va'da qilingan vaqtda topshirilganini so'rang.
- Yer va qurilishga ruxsat hujjatlarini ko'rsatishni so'rang. Ularning haqiqiyligini qurilish nazorati yoki kadastr organidan aniqlang.
- Qurilish maydoniga ish kuni boring. Odam va texnika ishlayaptimi yoki jim turibdimi?
- Kompaniya va loyiha nomini internetda qidiring. Bir xil shikoyat bir necha joyda takrorlansa, menejerdan shu haqda to'g'ridan-to'g'ri so'rang.

## Shartnomadagi bandlar

1. Uyning aniq manzili, qavati, raqami va loyiha bo'yicha maydoni.
2. Topshirish sanasi va kechiksa to'lanadigan jarima.
3. Yakuniy maydon kam yoki ko'p chiqsa, pul qanday qayta hisoblanishi.
4. Nimalar tayyor bo'ladi: deraza, eshik, suvoq, isitish, hisoblagichlar.
5. Shartnomani bekor qilish va pulni qaytarish tartibi.
6. Kamchiliklarni bepul tuzatish muddati.

Menejerning og'zaki va'dasi shartnomada bo'lmasa, uni yo'q deb hisoblang. Shartnomani imzolashdan oldin yuristga ko'rsating.

## To'lov

Pulni faqat shartnomada ko'rsatilgan hisobga o'tkazing va har bir to'lov hujjatini saqlang. Bo'lib to'lashda jami summani naqd narx bilan solishtiring.

## Qabul qilish kuni

Yorug' paytda boring. Ruletka, zaryadlovchi, marker va sath o'lchagich oling.

- Xonalarni o'lchab, hujjatdagi maydon bilan solishtiring.
- Derazalarni ochib yoping, oynada chiziq va atrofida yoriq bormi, qarang.
- Devor va burchaklar to'g'riligini sath o'lchagich bilan tekshiring.
- Suv, kanalizatsiya, rozetka va isitishni ishlatib ko'ring.
- Ventilyatsiya teshigiga qog'oz tuting: havo tortsa, u yopishib turadi.

## Kamchilik topilsa

Har birini suratga olib, dalolatnomaga yozing va tuzatish muddatini ko'rsating. "Keyin to'g'rilab beramiz" degan gapga ishonib, toza dalolatnomaga imzo qo'ymang. Tuzatilgandan keyin yana tekshiring.

Kalitni olgach, mulk huquqini ro'yxatdan o'tkazing. Kerakli hujjatlarni kadastr organidan so'rang.`,
      ru: `Покупая квартиру в строящемся доме, вы платите за то, чего ещё нет. Поэтому проверить застройщика и договор важнее, чем посмотреть образец квартиры.

## Проверка застройщика

- Съездите в дома, которые компания уже построила. Спросите жильцов, сдали ли дом в обещанный срок.
- Попросите документы на землю и разрешение на строительство. Подлинность уточните в органе строительного контроля или в кадастре.
- Приезжайте на стройку в рабочий день. Работают ли люди и техника или там тихо?
- Поищите в интернете название компании и проекта. Если одна и та же жалоба повторяется, прямо спросите о ней менеджера.

## Пункты договора

1. Точный адрес, этаж, номер квартиры и площадь по проекту.
2. Дата сдачи и неустойка за задержку.
3. Как пересчитают деньги, если итоговая площадь окажется меньше или больше.
4. Что будет готово: окна, дверь, штукатурка, отопление, счётчики.
5. Порядок расторжения договора и возврата денег.
6. Срок бесплатного устранения недостатков.

Если устного обещания менеджера нет в договоре, считайте, что его нет вообще. Покажите договор юристу до подписи.

## Оплата

Переводите деньги только на счёт, указанный в договоре, и храните каждый платёжный документ. При рассрочке сравните общую сумму с ценой при полной оплате.

## День приёмки

Приходите при дневном свете. Возьмите рулетку, зарядку, маркер и уровень.

- Измерьте комнаты и сравните с площадью в документах.
- Откройте и закройте окна, проверьте, нет ли царапин на стекле и щелей вокруг рамы.
- Проверьте уровнем стены и углы.
- Включите воду, проверьте слив, розетки и отопление.
- Поднесите к вентиляции лист бумаги: если тяга есть, он прижмётся к решётке.

## Если нашли недостатки

Сфотографируйте каждый, запишите в акт и укажите срок исправления. Не подписывайте чистый акт под обещание «потом поправим». После исправления проверьте ещё раз.

Получив ключи, зарегистрируйте право собственности. Какие нужны документы, спросите в кадастровом органе.`,
      en: `When you buy in an unfinished building you pay for something that does not exist yet. Checking the developer and the contract matters more than seeing the show flat.

## Check the developer

- Visit buildings the company has already finished. Ask residents whether they were handed over on time.
- Ask to see the land documents and the building permit. Confirm them with the construction supervision body or the cadastre office.
- Go to the site on a working day. Are people and machines at work, or is it quiet?
- Search online for the company and the project. If the same complaint keeps appearing, ask the sales manager about it directly.

## Clauses in the contract

1. The exact address, floor, flat number and planned area.
2. The handover date and the penalty for delay.
3. How the price is recalculated if the final area is smaller or larger.
4. What will be finished: windows, door, plaster, heating, meters.
5. How the contract can be ended and the money returned.
6. How long defects are fixed free of charge.

If a sales manager's promise is not in the contract, treat it as if it was never made. Show the contract to a lawyer before signing.

## Payment

Transfer money only to the account named in the contract and keep every payment document. If you pay in instalments, compare the total with the price for paying at once.

## Handover day

Go in daylight. Bring a tape measure, a charger, a marker and a spirit level.

- Measure the rooms and compare them with the area in the documents.
- Open and close the windows, and look for scratches on the glass and gaps around the frame.
- Check walls and corners with the level.
- Run the water and test the drains, sockets and heating.
- Hold a sheet of paper to the ventilation grille. If air is being drawn out, the paper will stick.

## If you find defects

Photograph each one, write it into the handover report and set a date for the repair. Do not sign a clean report in exchange for "we will fix it later". Check again after the repair.

Once you have the keys, register your ownership. Ask the cadastre office which documents you need.`,
    },
  },
];
