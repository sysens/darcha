import { dict } from './index';

export const auth = dict({
  uz: {
    meta: 'Kirish', help: 'Yordam xizmati',
    phone: { title: 'Darchaga kirish', lead: "Telefon raqamingizni yozing, SMS orqali kod yuboramiz. Hisobingiz bo'lmasa, shu yerning o'zida ochiladi.", label: 'Telefon raqami', submit: 'Kod olish', terms: "Davom etsangiz, foydalanish shartlariga rozi bo'lgan hisoblanasiz.", termsLink: "Shartlarni o'qish" },
    code: {
      title: 'SMSdagi kodni yozing', lead: (phone: string) => `${phone} raqamiga 6 xonali kod yubordik.`, label: 'Kod', submit: 'Kirish', change: "Raqamni o'zgartirish",
      resend: 'Yangi kod olish', wait: (s: number) => `Kod kelmadimi? ${s} soniyadan keyin yangisini so'rash mumkin.`, resent: 'Yangi kod yuborildi',
      recent: "Bu raqamga kod hozirgina yuborilgan. O'sha kodni yozing.", dev: 'Faqat lokal muhit uchun. SMS yuborilmadi, kod:',
    },
    password: { title: 'Parolni yozing', lead: "Bu hisobda SMS koddan keyin parol ham so'raladi.", label: 'Parol', submit: 'Kirish', other: "Parol esimda yo'q, tiklash kodim bor" },
    recovery: { title: 'Tiklash kodi bilan kirish', lead: "Parol o'rnatganingizda berilgan kodni yozing. Kirganingizdan keyin parol o'chadi, uni sozlamalarda qayta o'rnatishingiz mumkin.", label: 'Tiklash kodi', submit: "Parolni o'chirib kirish", other: 'Parol bilan kirish' },
    name: { title: 'Ismingiz nima?', lead: "U e'lonlaringiz va xabarlaringiz yonida ko'rinadi.", label: 'Ism', who: 'Darcha sizga nima uchun kerak?', self: "O'zim uchun", agent: 'Men rieltorman', submit: 'Boshlash' },
    err: { codeWrong: "Kod noto'g'ri. SMSdagi raqamlarni tekshiring", codeExpired: "Kod eskirgan. Yangisini so'rang", password: "Parol noto'g'ri", recovery: "Tiklash kodi noto'g'ri", name: 'Kamida 2 ta harf yozing', blocked: 'Bu hisob bloklangan. Sababini bilish uchun yordam xizmatiga yozing.', tooMany: "Urinishlar ko'payib ketdi. Bir necha daqiqadan keyin qayta urining." },
  },
  ru: {
    meta: 'Вход', help: 'Написать в поддержку',
    phone: { title: 'Вход в Darcha', lead: 'Введите номер телефона, мы пришлём код в SMS. Если аккаунта ещё нет, он появится сразу после входа.', label: 'Номер телефона', submit: 'Получить код', terms: 'Продолжая, вы соглашаетесь с условиями использования.', termsLink: 'Прочитать условия' },
    code: {
      title: 'Введите код из SMS', lead: (phone: string) => `Мы отправили шестизначный код на номер ${phone}.`, label: 'Код', submit: 'Войти', change: 'Изменить номер',
      resend: 'Получить новый код', wait: (s: number) => `Код не пришёл? Новый можно запросить через ${s} сек.`, resent: 'Новый код отправлен',
      recent: 'На этот номер только что отправили код. Введите его.', dev: 'Только для локальной разработки. SMS не отправлено, код:',
    },
    password: { title: 'Введите пароль', lead: 'В этом аккаунте после кода из SMS нужен ещё и пароль.', label: 'Пароль', submit: 'Войти', other: 'Не помню пароль, есть код восстановления' },
    recovery: { title: 'Вход с кодом восстановления', lead: 'Введите код, который вы получили при установке пароля. После входа пароль отключится, новый можно задать в настройках.', label: 'Код восстановления', submit: 'Отключить пароль и войти', other: 'Войти с паролем' },
    name: { title: 'Как вас зовут?', lead: 'Имя видно рядом с вашими объявлениями и сообщениями.', label: 'Имя', who: 'Для чего вам Darcha?', self: 'Для себя', agent: 'Я риелтор', submit: 'Начать' },
    err: { codeWrong: 'Неверный код. Сверьте цифры с SMS', codeExpired: 'Код устарел. Запросите новый', password: 'Неверный пароль', recovery: 'Неверный код восстановления', name: 'Напишите хотя бы 2 буквы', blocked: 'Этот аккаунт заблокирован. Чтобы узнать причину, напишите в поддержку.', tooMany: 'Слишком много попыток. Попробуйте снова через несколько минут.' },
  },
  en: {
    meta: 'Log in', help: 'Contact support',
    phone: { title: 'Log in to Darcha', lead: "Enter your phone number and we'll text you a code. If you don't have an account yet, this creates one.", label: 'Phone number', submit: 'Get a code', terms: 'By continuing you agree to the terms of use.', termsLink: 'Read the terms' },
    code: {
      title: 'Enter the code from the text', lead: (phone: string) => `We sent a 6-digit code to ${phone}.`, label: 'Code', submit: 'Log in', change: 'Change number',
      resend: 'Get a new code', wait: (s: number) => `No code yet? You can request a new one in ${s} s.`, resent: 'New code sent',
      recent: 'A code was sent to this number a moment ago. Enter that one.', dev: 'Local development only. No text was sent, the code is:',
    },
    password: { title: 'Enter your password', lead: 'This account asks for a password after the text code.', label: 'Password', submit: 'Log in', other: 'I forgot it, but I have a recovery code' },
    recovery: { title: 'Log in with a recovery code', lead: 'Enter the code you were given when you set the password. Logging in this way turns the password off; you can set a new one in settings.', label: 'Recovery code', submit: 'Turn off password and log in', other: 'Use the password instead' },
    name: { title: 'What is your name?', lead: 'It appears next to your listings and messages.', label: 'Name', who: 'What will you use Darcha for?', self: 'My own home', agent: 'I am an agent', submit: 'Get started' },
    err: { codeWrong: 'Wrong code. Check the digits in the text', codeExpired: 'This code has expired. Request a new one', password: 'Wrong password', recovery: 'Wrong recovery code', name: 'Write at least 2 letters', blocked: 'This account is blocked. Write to support to find out why.', tooMany: 'Too many attempts. Try again in a few minutes.' },
  },
});
