import type { District, Region } from '../../shared/types.ts';
import type { Db } from '../src/db.ts';

// Ma'lumotnoma: O'zbekiston hududlari. Id'lar barqaror (viloyat × 100 + tartib) — e'lonlar shu id'larga bog'langan, ularni
// o'zgartirmang, yangisini oxiriga qo'shing. Koordinata — tuman markazi (taxminan, bir necha km aniqlikda).
type Row = [id: number, uz: string, ru: string, en: string, lat: number, lng: number];
type Source = { id: number; slug: string; name: Region['name']; lat: number; lng: number; tumans: Row[]; cities: Row[] };

const SOURCE: Source[] = [
  { id: 1, slug: 'toshkent-shahri', name: { uz: 'Toshkent shahri', ru: 'Город Ташкент', en: 'Tashkent city' }, lat: 41.3111, lng: 69.2797,
    tumans: [
      [101, 'Bektemir', 'Бектемирский', 'Bektemir', 41.218, 69.335],
      [102, 'Chilonzor', 'Чиланзарский', 'Chilanzar', 41.276, 69.205],
      [103, 'Mirobod', 'Мирабадский', 'Mirabad', 41.285, 69.288],
      [104, "Mirzo Ulug'bek", 'Мирзо-Улугбекский', 'Mirzo Ulugbek', 41.335, 69.342],
      [105, 'Olmazor', 'Алмазарский', 'Almazar', 41.354, 69.222],
      [106, 'Sergeli', 'Сергелийский', 'Sergeli', 41.228, 69.222],
      [107, 'Shayxontohur', 'Шайхантахурский', 'Shaykhantakhur', 41.325, 69.228],
      [108, 'Uchtepa', 'Учтепинский', 'Uchtepa', 41.298, 69.18],
      [109, 'Yakkasaroy', 'Яккасарайский', 'Yakkasaray', 41.283, 69.25],
      [110, 'Yangihayot', 'Янгихаётский', 'Yangihayot', 41.2, 69.216],
      [111, 'Yashnobod', 'Яшнабадский', 'Yashnabad', 41.291, 69.33],
      [112, 'Yunusobod', 'Юнусабадский', 'Yunusabad', 41.362, 69.288],
    ], cities: [] },
  { id: 2, slug: 'toshkent-viloyati', name: { uz: 'Toshkent viloyati', ru: 'Ташкентская область', en: 'Tashkent region' }, lat: 41.04, lng: 69.358,
    tumans: [
      [201, 'Bekobod', 'Бекабадский', 'Bekabad', 40.372, 69.238],
      [202, "Bo'ka", 'Букинский', 'Buka', 40.811, 69.194],
      [203, "Bo'stonliq", 'Бостанлыкский', 'Bostanliq', 41.57, 69.77],
      [204, 'Chinoz', 'Чиназский', 'Chinaz', 40.941, 68.755],
      [205, 'Ohangaron', 'Ахангаранский', 'Akhangaran', 41, 69.9],
      [206, "Oqqo'rg'on", 'Аккурганский', 'Akkurgan', 40.875, 69.046],
      [207, "O'rta Chirchiq", 'Уртачирчикский', 'Urta Chirchik', 41.043, 69.357],
      [208, 'Parkent', 'Паркентский', 'Parkent', 41.293, 69.681],
      [209, 'Piskent', 'Пскентский', 'Pskent', 40.897, 69.35],
      [210, 'Qibray', 'Кибрайский', 'Kibray', 41.39, 69.465],
      [211, 'Quyi Chirchiq', 'Куйичирчикский', 'Quyi Chirchik', 40.856, 68.928],
      [212, 'Toshkent', 'Ташкентский', 'Tashkent', 41.402, 69.205],
      [213, "Yangiyo'l", 'Янгиюльский', 'Yangiyul', 41.118, 69.06],
      [214, 'Yuqori Chirchiq', 'Юкоричирчикский', 'Yukori Chirchik', 41.25, 69.5],
      [215, 'Zangiota', 'Зангиатинский', 'Zangiata', 41.2, 69.122],
    ], cities: [
      [216, 'Nurafshon', 'Нурафшан', 'Nurafshon', 41.04, 69.358],
      [217, 'Angren', 'Ангрен', 'Angren', 41.011, 70.073],
      [218, 'Bekobod', 'Бекабад', 'Bekabad', 40.226, 69.229],
      [219, 'Chirchiq', 'Чирчик', 'Chirchik', 41.467, 69.583],
      [220, 'Ohangaron', 'Ахангаран', 'Akhangaran', 40.907, 69.638],
      [221, 'Olmaliq', 'Алмалык', 'Almalyk', 40.85, 69.6],
      [222, "Yangiyo'l", 'Янгиюль', 'Yangiyul', 41.113, 69.047],
    ] },
  { id: 3, slug: 'andijon', name: { uz: 'Andijon viloyati', ru: 'Андижанская область', en: 'Andijan region' }, lat: 40.783, lng: 72.351,
    tumans: [
      [301, 'Andijon', 'Андижанский', 'Andijan', 40.8, 72.417],
      [302, 'Asaka', 'Асакинский', 'Asaka', 40.641, 72.239],
      [303, 'Baliqchi', 'Балыкчинский', 'Balikchi', 40.9, 71.86],
      [304, "Bo'ston", 'Бостонский', 'Buston', 40.69, 71.92],
      [305, 'Buloqboshi', 'Булакбашинский', 'Bulakbashi', 40.62, 72.47],
      [306, 'Izboskan', 'Избасканский', 'Izbaskan', 40.9, 72.25],
      [307, 'Jalaquduq', 'Джалакудукский', 'Jalakuduk', 40.726, 72.628],
      [308, 'Marhamat', 'Мархаматский', 'Markhamat', 40.5, 72.317],
      [309, "Oltinko'l", 'Алтынкульский', 'Altinkul', 40.783, 72.188],
      [310, 'Paxtaobod', 'Пахтаабадский', 'Pakhtaabad', 40.933, 72.5],
      [311, "Qo'rg'ontepa", 'Кургантепинский', 'Kurgantepa', 40.733, 72.767],
      [312, 'Shahrixon', 'Шахриханский', 'Shakhrikhan', 40.717, 72.067],
      [313, "Ulug'nor", 'Улугнорский', 'Ulugnor', 40.762, 71.701],
      [314, "Xo'jaobod", 'Ходжаабадский', 'Khojaabad', 40.667, 72.583],
    ], cities: [
      [315, 'Andijon', 'Андижан', 'Andijan', 40.783, 72.351],
      [316, 'Xonobod', 'Ханабад', 'Khanabad', 40.813, 72.973],
    ] },
  { id: 4, slug: 'buxoro', name: { uz: 'Buxoro viloyati', ru: 'Бухарская область', en: 'Bukhara region' }, lat: 39.775, lng: 64.429,
    tumans: [
      [401, 'Buxoro', 'Бухарский', 'Bukhara', 39.85, 64.433],
      [402, "G'ijduvon", 'Гиждуванский', 'Gijduvan', 40.1, 64.667],
      [403, 'Jondor', 'Жондорский', 'Jondor', 39.733, 64.183],
      [404, 'Kogon', 'Каганский', 'Kagan', 39.72, 64.58],
      [405, 'Olot', 'Алатский', 'Alat', 39.415, 63.803],
      [406, 'Peshku', 'Пешкунский', 'Peshku', 40.037, 64.388],
      [407, "Qorako'l", 'Каракульский', 'Karakul', 39.51, 63.846],
      [408, 'Qorovulbozor', 'Караулбазарский', 'Karaulbazar', 39.5, 64.8],
      [409, 'Romitan', 'Ромитанский', 'Romitan', 39.93, 64.38],
      [410, 'Shofirkon', 'Шафирканский', 'Shafirkan', 40.12, 64.5],
      [411, 'Vobkent', 'Вабкентский', 'Vabkent', 40.023, 64.514],
    ], cities: [
      [412, 'Buxoro', 'Бухара', 'Bukhara', 39.775, 64.429],
      [413, 'Kogon', 'Каган', 'Kagan', 39.723, 64.552],
    ] },
  { id: 5, slug: 'fargona', name: { uz: "Farg'ona viloyati", ru: 'Ферганская область', en: 'Fergana region' }, lat: 40.386, lng: 71.786,
    tumans: [
      [501, 'Beshariq', 'Бешарыкский', 'Besharik', 40.435, 70.61],
      [502, "Bog'dod", 'Багдадский', 'Bagdad', 40.45, 71.2],
      [503, 'Buvayda', 'Бувайдинский', 'Buvayda', 40.583, 71.167],
      [504, "Dang'ara", 'Дангаринский', 'Dangara', 40.6, 70.892],
      [505, "Farg'ona", 'Ферганский', 'Fergana', 40.171, 71.729],
      [506, 'Furqat', 'Фуркатский', 'Furkat', 40.502, 70.741],
      [507, 'Oltiariq', 'Алтыарыкский', 'Altiarik', 40.392, 71.502],
      [508, "O'zbekiston", 'Узбекистанский', 'Uzbekistan', 40.376, 70.816],
      [509, "Qo'shtepa", 'Куштепинский', 'Kushtepa', 40.524, 71.65],
      [510, 'Quva', 'Кувинский', 'Kuva', 40.513, 72.061],
      [511, 'Rishton', 'Риштанский', 'Rishtan', 40.357, 71.285],
      [512, "So'x", 'Сохский', 'Sokh', 39.95, 71.12],
      [513, 'Toshloq', 'Ташлакский', 'Tashlak', 40.48, 71.78],
      [514, "Uchko'prik", 'Учкуприкский', 'Uchkuprik', 40.511, 71.026],
      [515, 'Yozyovon', 'Язъяванский', 'Yazyavan', 40.653, 71.643],
    ], cities: [
      [516, "Farg'ona", 'Фергана', 'Fergana', 40.386, 71.786],
      [517, "Marg'ilon", 'Маргилан', 'Margilan', 40.467, 71.717],
      [518, "Qo'qon", 'Коканд', 'Kokand', 40.529, 70.943],
      [519, 'Quvasoy', 'Кувасай', 'Kuvasay', 40.297, 71.98],
    ] },
  { id: 6, slug: 'jizzax', name: { uz: 'Jizzax viloyati', ru: 'Джизакская область', en: 'Jizzakh region' }, lat: 40.117, lng: 67.85,
    tumans: [
      [601, 'Arnasoy', 'Арнасайский', 'Arnasay', 40.5, 67.867],
      [602, 'Baxmal', 'Бахмальский', 'Bakhmal', 39.743, 67.63],
      [603, "Do'stlik", 'Дустликский', 'Dustlik', 40.526, 68.031],
      [604, 'Forish', 'Фаришский', 'Farish', 40.459, 67.223],
      [605, "G'allaorol", 'Галляаральский', 'Gallaaral', 39.988, 67.584],
      [606, "Mirzacho'l", 'Мирзачульский', 'Mirzachul', 40.667, 68.083],
      [607, 'Paxtakor', 'Пахтакорский', 'Pakhtakor', 40.317, 67.967],
      [608, 'Sharof Rashidov', 'Шараф-Рашидовский', 'Sharof Rashidov', 40.083, 67.8],
      [609, 'Yangiobod', 'Янгиабадский', 'Yangiabad', 39.99, 68.757],
      [610, 'Zafarobod', 'Зафарабадский', 'Zafarabad', 40.333, 67.833],
      [611, 'Zarbdor', 'Зарбдарский', 'Zarbdar', 40.093, 68.182],
      [612, 'Zomin', 'Зааминский', 'Zaamin', 39.96, 68.395],
    ], cities: [
      [613, 'Jizzax', 'Джизак', 'Jizzakh', 40.117, 67.85],
    ] },
  { id: 7, slug: 'xorazm', name: { uz: 'Xorazm viloyati', ru: 'Хорезмская область', en: 'Khorezm region' }, lat: 41.55, lng: 60.633,
    tumans: [
      [701, "Bog'ot", 'Багатский', 'Bagat', 41.35, 60.817],
      [702, 'Gurlan', 'Гурленский', 'Gurlan', 41.845, 60.392],
      [703, 'Hazorasp', 'Хазараспский', 'Khazarasp', 41.31, 61.075],
      [704, "Qo'shko'pir", 'Кошкупырский', 'Koshkupir', 41.533, 60.35],
      [705, 'Shovot', 'Шаватский', 'Shavat', 41.65, 60.3],
      [706, "Tuproqqal'a", 'Тупроккалинский', 'Tuproqqala', 41.2, 61.32],
      [707, 'Urganch', 'Ургенчский', 'Urgench', 41.57, 60.66],
      [708, 'Xiva', 'Хивинский', 'Khiva', 41.333, 60.417],
      [709, 'Xonqa', 'Ханкинский', 'Khanka', 41.467, 60.783],
      [710, 'Yangiariq', 'Янгиарыкский', 'Yangiarik', 41.363, 60.608],
      [711, 'Yangibozor', 'Янгибазарский', 'Yangibazar', 41.717, 60.5],
    ], cities: [
      [712, 'Urganch', 'Ургенч', 'Urgench', 41.55, 60.633],
      [713, 'Xiva', 'Хива', 'Khiva', 41.381, 60.361],
    ] },
  { id: 8, slug: 'namangan', name: { uz: 'Namangan viloyati', ru: 'Наманганская область', en: 'Namangan region' }, lat: 40.995, lng: 71.673,
    tumans: [
      [801, 'Chortoq', 'Чартакский', 'Chartak', 41.069, 71.815],
      [802, 'Chust', 'Чустский', 'Chust', 41, 71.233],
      [803, 'Kosonsoy', 'Касансайский', 'Kasansay', 41.249, 71.546],
      [804, 'Mingbuloq', 'Мингбулакский', 'Mingbulak', 40.78, 71.35],
      [805, 'Namangan', 'Наманганский', 'Namangan', 40.92, 71.647],
      [806, 'Norin', 'Нарынский', 'Naryn', 40.917, 72],
      [807, 'Pop', 'Папский', 'Pap', 40.874, 71.109],
      [808, "To'raqo'rg'on", 'Туракурганский', 'Turakurgan', 41, 71.516],
      [809, "Uchqo'rg'on", 'Учкурганский', 'Uchkurgan', 41.114, 72.079],
      [810, 'Uychi', 'Уйчинский', 'Uychi', 41.029, 71.848],
      [811, "Yangiqo'rg'on", 'Янгикурганский', 'Yangikurgan', 41.192, 71.728],
    ], cities: [
      [812, 'Namangan', 'Наманган', 'Namangan', 40.995, 71.673],
    ] },
  { id: 9, slug: 'navoiy', name: { uz: 'Navoiy viloyati', ru: 'Навоийская область', en: 'Navoi region' }, lat: 40.09, lng: 65.379,
    tumans: [
      [901, 'Karmana', 'Карманинский', 'Karmana', 40.141, 65.365],
      [902, 'Konimex', 'Канимехский', 'Kanimekh', 40.276, 65.138],
      [903, 'Navbahor', 'Навбахорский', 'Navbakhor', 40.217, 65.3],
      [904, 'Nurota', 'Нуратинский', 'Nurata', 40.565, 65.685],
      [905, 'Qiziltepa', 'Кызылтепинский', 'Kiziltepa', 40.032, 64.849],
      [906, 'Tomdi', 'Тамдынский', 'Tamdy', 41.753, 64.621],
      [907, 'Uchquduq', 'Учкудукский', 'Uchkuduk', 42.157, 63.556],
      [908, 'Xatirchi', 'Хатырчинский', 'Khatirchi', 40.033, 65.967],
    ], cities: [
      [909, 'Navoiy', 'Навои', 'Navoi', 40.09, 65.379],
      [910, 'Zarafshon', 'Зарафшан', 'Zarafshan', 41.567, 64.2],
      [911, "G'ozg'on", 'Газган', 'Gazgan', 40.594, 65.496],
    ] },
  { id: 10, slug: 'qashqadaryo', name: { uz: 'Qashqadaryo viloyati', ru: 'Кашкадарьинская область', en: 'Kashkadarya region' }, lat: 38.861, lng: 65.785,
    tumans: [
      [1001, 'Chiroqchi', 'Чиракчинский', 'Chirakchi', 39.034, 66.572],
      [1002, 'Dehqonobod', 'Дехканабадский', 'Dekhkanabad', 38.35, 66.496],
      [1003, "G'uzor", 'Гузарский', 'Guzar', 38.621, 66.248],
      [1004, 'Kasbi', 'Касбийский', 'Kasbi', 38.876, 65.461],
      [1005, 'Kitob', 'Китабский', 'Kitab', 39.12, 66.883],
      [1006, "Ko'kdala", 'Кукдалинский', 'Kukdala', 39.222, 66.163],
      [1007, 'Koson', 'Касанский', 'Kasan', 39.037, 65.573],
      [1008, 'Mirishkor', 'Миришкорский', 'Mirishkor', 38.901, 64.916],
      [1009, 'Muborak', 'Мубарекский', 'Mubarek', 39.26, 65.156],
      [1010, 'Nishon', 'Нишанский', 'Nishan', 38.558, 65.571],
      [1011, 'Qamashi', 'Камашинский', 'Kamashi', 38.793, 66.475],
      [1012, 'Qarshi', 'Каршинский', 'Karshi', 38.865, 65.713],
      [1013, 'Shahrisabz', 'Шахрисабзский', 'Shakhrisabz', 39.05, 66.87],
      [1014, "Yakkabog'", 'Яккабагский', 'Yakkabag', 38.97, 66.68],
    ], cities: [
      [1015, 'Qarshi', 'Карши', 'Karshi', 38.861, 65.785],
      [1016, 'Shahrisabz', 'Шахрисабз', 'Shakhrisabz', 39.053, 66.834],
    ] },
  { id: 11, slug: 'qoraqalpogiston', name: { uz: "Qoraqalpog'iston Respublikasi", ru: 'Республика Каракалпакстан', en: 'Republic of Karakalpakstan' }, lat: 42.465, lng: 59.602,
    tumans: [
      [1101, 'Amudaryo', 'Амударьинский', 'Amudarya', 42.124, 60.058],
      [1102, 'Beruniy', 'Берунийский', 'Beruni', 41.683, 60.75],
      [1103, "Bo'zatov", 'Бозатауский', 'Bozatau', 43.02, 59.35],
      [1104, 'Chimboy', 'Чимбайский', 'Chimbay', 42.936, 59.775],
      [1105, "Ellikqal'a", 'Элликкалинский', 'Ellikkala', 41.848, 60.93],
      [1106, 'Kegeyli', 'Кегейлийский', 'Kegeyli', 42.777, 59.608],
      [1107, "Mo'ynoq", 'Муйнакский', 'Muynak', 43.767, 59.033],
      [1108, 'Nukus', 'Нукусский', 'Nukus', 42.6, 59.533],
      [1109, "Qanliko'l", 'Канлыкульский', 'Kanlikul', 42.833, 59],
      [1110, "Qo'ng'irot", 'Кунградский', 'Kungrad', 43.076, 58.907],
      [1111, "Qorao'zak", 'Караузякский', 'Karauzyak', 43.028, 60.013],
      [1112, 'Shumanay', 'Шуманайский', 'Shumanay', 42.639, 58.917],
      [1113, 'Taxiatosh', 'Тахиаташский', 'Takhiatash', 42.337, 59.535],
      [1114, "Taxtako'pir", 'Тахтакупырский', 'Takhtakupir', 43.023, 60.289],
      [1115, "To'rtko'l", 'Турткульский', 'Turtkul', 41.55, 61],
      [1116, "Xo'jayli", 'Ходжейлийский', 'Khojayli', 42.414, 59.453],
    ], cities: [
      [1117, 'Nukus', 'Нукус', 'Nukus', 42.465, 59.602],
    ] },
  { id: 12, slug: 'samarqand', name: { uz: 'Samarqand viloyati', ru: 'Самаркандская область', en: 'Samarkand region' }, lat: 39.655, lng: 66.976,
    tumans: [
      [1201, "Bulung'ur", 'Булунгурский', 'Bulungur', 39.76, 67.27],
      [1202, 'Ishtixon', 'Иштыханский', 'Ishtikhan', 39.966, 66.486],
      [1203, 'Jomboy', 'Джамбайский', 'Jambay', 39.7, 67.09],
      [1204, "Kattaqo'rg'on", 'Каттакурганский', 'Kattakurgan', 39.93, 66.3],
      [1205, 'Narpay', 'Нарпайский', 'Narpay', 39.922, 65.925],
      [1206, 'Nurobod', 'Нурабадский', 'Nurabad', 39.61, 66.28],
      [1207, 'Oqdaryo', 'Акдарьинский', 'Akdarya', 39.833, 66.8],
      [1208, "Pastdarg'om", 'Пастдаргомский', 'Pastdargom', 39.709, 66.661],
      [1209, 'Paxtachi', 'Пахтачийский', 'Pakhtachi', 40.03, 65.666],
      [1210, 'Payariq', 'Пайарыкский', 'Payarik', 39.989, 66.846],
      [1211, "Qo'shrabot", 'Кошрабадский', 'Koshrabad', 40.333, 66.5],
      [1212, 'Samarqand', 'Самаркандский', 'Samarkand', 39.583, 66.917],
      [1213, 'Toyloq', 'Тайлакский', 'Taylak', 39.601, 67.091],
      [1214, 'Urgut', 'Ургутский', 'Urgut', 39.4, 67.25],
    ], cities: [
      [1215, 'Samarqand', 'Самарканд', 'Samarkand', 39.655, 66.976],
      [1216, "Kattaqo'rg'on", 'Каттакурган', 'Kattakurgan', 39.896, 66.266],
    ] },
  { id: 13, slug: 'sirdaryo', name: { uz: 'Sirdaryo viloyati', ru: 'Сырдарьинская область', en: 'Syrdarya region' }, lat: 40.49, lng: 68.782,
    tumans: [
      [1301, 'Boyovut', 'Баяутский', 'Bayaut', 40.394, 68.954],
      [1302, 'Guliston', 'Гулистанский', 'Gulistan', 40.53, 68.82],
      [1303, 'Mirzaobod', 'Мирзаабадский', 'Mirzaabad', 40.473, 68.624],
      [1304, 'Oqoltin', 'Акалтынский', 'Akaltin', 40.5, 68.333],
      [1305, 'Sardoba', 'Сардобинский', 'Sardoba', 40.35, 68.25],
      [1306, 'Sayxunobod', 'Сайхунабадский', 'Saykhunabad', 40.679, 68.787],
      [1307, 'Sirdaryo', 'Сырдарьинский', 'Syrdarya', 40.84, 68.662],
      [1308, 'Xovos', 'Хавастский', 'Khavast', 40.22, 68.84],
    ], cities: [
      [1309, 'Guliston', 'Гулистан', 'Gulistan', 40.49, 68.782],
      [1310, 'Shirin', 'Ширин', 'Shirin', 40.226, 69.12],
      [1311, 'Yangiyer', 'Янгиер', 'Yangiyer', 40.267, 68.817],
    ] },
  { id: 14, slug: 'surxondaryo', name: { uz: 'Surxondaryo viloyati', ru: 'Сурхандарьинская область', en: 'Surkhandarya region' }, lat: 37.224, lng: 67.278,
    tumans: [
      [1401, 'Angor', 'Ангорский', 'Angor', 37.45, 67.15],
      [1402, 'Bandixon', 'Бандиханский', 'Bandikhan', 37.833, 67.367],
      [1403, 'Boysun', 'Байсунский', 'Baysun', 38.212, 67.199],
      [1404, 'Denov', 'Денауский', 'Denau', 38.267, 67.89],
      [1405, "Jarqo'rg'on", 'Джаркурганский', 'Jarkurgan', 37.505, 67.417],
      [1406, 'Muzrabot', 'Музрабадский', 'Muzrabad', 37.417, 66.833],
      [1407, 'Oltinsoy', 'Алтынсайский', 'Altinsay', 38.197, 67.695],
      [1408, 'Qiziriq', 'Кизирикский', 'Kizirik', 37.607, 67.286],
      [1409, "Qumqo'rg'on", 'Кумкурганский', 'Kumkurgan', 37.817, 67.583],
      [1410, 'Sariosiyo', 'Сариасийский', 'Sariasiya', 38.417, 67.95],
      [1411, 'Sherobod', 'Шерабадский', 'Sherabad', 37.66, 67.01],
      [1412, "Sho'rchi", 'Шурчинский', 'Shurchi', 38, 67.783],
      [1413, 'Termiz', 'Термезский', 'Termez', 37.26, 67.3],
      [1414, 'Uzun', 'Узунский', 'Uzun', 38.3, 68.05],
    ], cities: [
      [1415, 'Termiz', 'Термез', 'Termez', 37.224, 67.278],
    ] },
];

const slug = (uz: string) => uz.toLowerCase().replaceAll("'", '').replaceAll(' ', '-');

export const REGIONS: Region[] = SOURCE.map(({ tumans, cities, ...r }) => ({
  ...r,
  districts: [
    ...tumans.map(([id, uz, ru, en, lat, lng]): District => (
      { id, regionId: r.id, slug: slug(uz), name: { uz: `${uz} tumani`, ru: `${ru} район`, en: `${en} district` }, lat, lng })),
    ...cities.map(([id, uz, ru, en, lat, lng]): District => (
      { id, regionId: r.id, slug: `${slug(uz)}-shahri`, name: { uz: `${uz} shahri`, ru: `Город ${ru}`, en: `${en} city` }, lat, lng })),
  ],
}));

const upsert = (table: string, cols: string[]) => `insert into ${table}(${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')})
  on conflict (id) do update set ${cols.slice(1).map((c) => `${c} = excluded.${c}`).join(', ')}`;
const COLS = ['id', 'slug', 'name_uz', 'name_ru', 'name_en', 'lat', 'lng'];

/** Ishlab chiqarishda ham kerak. Qayta ishga tushirish xavfsiz: borini yangilaydi, hech narsani o'chirmaydi. */
export async function seedGeo(db: Db) {
  await db.tx(async (q) => {
    for (const r of REGIONS) {
      await q.query(upsert('regions', COLS), [r.id, r.slug, r.name.uz, r.name.ru, r.name.en, r.lat, r.lng]);
      for (const d of r.districts) {
        await q.query(upsert('districts', [...COLS, 'region_id']), [d.id, d.slug, d.name.uz, d.name.ru, d.name.en, d.lat, d.lng, d.regionId]);
      }
    }
  });
}
