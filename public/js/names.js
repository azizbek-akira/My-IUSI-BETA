/* Fan, yo‘nalish va dars turi nomlari.
   data.js dagi nomlar jadvaldan aynan olingan (bosh harflar, imlo xatolari bilan). Ular o‘zgartirilmaydi,
   ekranda shu lug‘atdagi yozuv chiqadi. Yangi fan qo‘shilsa va bu yerda bo‘lmasa, nom avtomatik tozalanadi.
   Fan: 'jadvaldagi nom': ['to‘liq nom', 'hafta ko‘rinishi uchun qisqa nom (8 harfgacha)'] */
window.IUSI_NAMES = (() => {
  const SUBJECTS = {
    "ARAB TILI": ['Arab tili', 'Arab tili'], "UMUMIY TILSHUNOSLIK": ['Umumiy tilshunoslik', 'Tilshun.'], "G'ARB TILI VA ADABIYOTI": ['G‘arb tili va adabiyoti', 'G‘arb t.'],
    "RUS TILI": ['Rus tili', 'Rus tili'], "O'ZBEKISTONNING ENG YANGI TARIXI": ['O‘zbekistonning eng yangi tarixi', 'Tarix'], "Creative hours": ['Creative hours', 'Creative'],
    "Arxitektura qalam, rang, va haykaltaroshik": ['Arxitekturaviy qalam, rang va haykaltaroshlik', 'Qalam'], "Arxitekturaviy loyixalsh asoslari": ['Arxitekturaviy loyihalash asoslari', 'Loyiha'],
    "INGLIZ TILI": ['Ingliz tili', 'Ingliz'], "AKADEMIK YOZUV": ['Akademik yozuv', 'Yozuv'], "FIZIKA": ['Fizika', 'Fizika'], "Hisob (Calculus)": ['Hisob (Calculus)', 'Hisob'],
    "DASURLASH": ['Dasturlash', 'Dastur'], "O'zbek tilini soxada qo'llanilishi": ['O‘zbek tilining sohada qo‘llanilishi', 'O‘zbek t.'], "ONA TILI": ['Ona tili', 'Ona tili'],
    "BOSHLANG'ICH MATEMATIKA KURSI NAZARIYASI": ['Boshlang‘ich matematika kursi nazariyasi', 'Matem.'], "MEDIASAVAODXONLIK VA AXBOROT MADANIYATI": ['Mediasavodxonlik va axborot madaniyati', 'Media'],
    "UMUMIY PSIXOLOGIYA": ['Umumiy psixologiya', 'Psixol.'], "BOSHLANG'ICH TA'LIM PEDAGOGIKASI": ['Boshlang‘ich ta’lim pedagogikasi', 'Pedagog.'],
    "Linguistics": ['Linguistics', 'Linguis.'], "LINGUISTICS": ['Linguistics', 'Linguis.'], "Practical Grammar and Phonetics": ['Practical Grammar and Phonetics', 'Grammar'], "Oral Speech Practice": ['Oral Speech Practice', 'Speech'],
    "Reading and Writing Practice": ['Reading and Writing Practice', 'Reading'], "Information Technology": ['Information Technology', 'IT'], "Oral practice": ['Oral Practice', 'Speech'], "Literary Studies": ['Literary Studies', 'Literary'],
    "IQTISODIYOT NAZARIYASI": ['Iqtisodiyot nazariyasi', 'Nazariya'], "AMALIY MATEMATIKA": ['Amaliy matematika', 'Matem.'], "IQTISODIY TA'LIMOTLAR TARIXI": ['Iqtisodiy ta’limotlar tarixi', 'Ta’limot'],
    "Iqtisodiyotda axborot kommunikatsiya texnologiyalari va tizimlari": ['Iqtisodiyotda axborot-kommunikatsiya texnologiyalari va tizimlari', 'AKT'], "Iqtisodiyotda AKT": ['Iqtisodiyotda AKT', 'AKT'],
    "Yangiliklar va repartyorlik maxorati": ['Yangiliklar va reportyorlik mahorati', 'Yangilik'], "Milliy va jaxon jurnalistikasi tarixi": ['Milliy va jahon jurnalistikasi tarixi', 'Jurnal.'],
    "JURNALISTIKA VA OMMAVIY KOMMUNIKATSIYA ASOSLARI": ['Jurnalistika va ommaviy kommunikatsiya asoslari', 'Asoslar'], "DASTURLASH": ['Dasturlash', 'Dastur'], "FALSAFA": ['Falsafa', 'Falsafa'],
    "AKADEMIK KO'NIKMALAR VA KASBIY KOMPETENTLIK": ['Akademik ko‘nikmalar va kasbiy kompetentlik', 'Ko‘nikma'], "XITOY TILI": ['Xitoy tili', 'Xitoy t.'],
    "KONSTITUTSIYA HUQUQI": ['Konstitutsiya huquqi', 'Konstit.'], "DAVLAT VA HUQUQ NAZARIYASI": ['Davlat va huquq nazariyasi', 'Davlat'], "YURISTLAR UCHUN INGLIZ TILI": ['Yuristlar uchun ingliz tili', 'Ingliz'],
    "Xalqaro xuquq normalari": ['Xalqaro huquq normalari', 'Xalqaro'], "JINOYAT XUQUQI": ['Jinoyat huquqi', 'Jinoyat'], "Rus tili": ['Rus tili', 'Rus tili'],
    "Mediasavodxonlik va axborot madaniyati": ['Mediasavodxonlik va axborot madaniyati', 'Media'], "O'zbekistonning eng yangi tarixi": ['O‘zbekistonning eng yangi tarixi', 'Tarix'],
    "DAVLAT TILIDA ISH YURITISH": ['Davlat tilida ish yuritish', 'Ish yur.'], "Matematika va uni o'qitish metodikasi": ['Matematika va uni o‘qitish metodikasi', 'Matem.'],
    "Fizika": ['Fizika', 'Fizika'], "Dasturlash": ['Dasturlash', 'Dastur'], "Falsafa": ['Falsafa', 'Falsafa'],
    "Arab tili gramatikasi": ['Arab tili grammatikasi', 'Gramm.'], "Arab tili fonetikasi": ['Arab tili fonetikasi', 'Fonetika'], "Arab tili gapirish ko'nikmasinini rivojlantirish": ['Arab tilida gapirish ko‘nikmasini rivojlantirish', 'Gapirish'],
    "Arab tili matinlar b ilan ishlash": ['Arab tilidagi matnlar bilan ishlash', 'Matnlar'], "G'arb tili va adabiyoti": ['G‘arb tili va adabiyoti', 'G‘arb t.'],
    "Arxitekturaviy qalam, rang, va haykaltaroshlik": ['Arxitekturaviy qalam, rang va haykaltaroshlik', 'Qalam'], "DINSHUNOSLIK": ['Dinshunoslik', 'Dinshun.'], "Amaliy matematika": ['Amaliy matematika', 'Matem.'],
    "Iqtisodiyot nazariyasi": ['Iqtisodiyot nazariyasi', 'Nazariya'], "Iqtisodiyotda ta'limotlar tarixi": ['Iqtisodiy ta’limotlar tarixi', 'Ta’limot'],
    "Новейшая история Узбекистана": ['Новейшая история Узбекистана', 'История'], "Введение в литературоведение": ['Введение в литературоведение', 'Литерат.'], "АНГЛИЙСКИЙ ЯЗЫК": ['Английский язык', 'Англ. яз.'],
    "ПРАКТИЧЕСКИЙ УЗБЕКСКИЙ ЯЗЫК": ['Практический узбекский язык', 'Узб. яз.'], "Введение в языкознание": ['Введение в языкознание', 'Языкозн.'], "ФОЛЬКЛОР": ['Фольклор', 'Фольк.'], "ЭКОНОМИЧЕСКАЯ ТЕОРИЯ": ['Экономическая теория', 'Теория'],
    "ФИЛОСОФИЯ": ['Философия', 'Филос.'], "Философия": ['Философия', 'Филос.'], "АКАДЕМИЧЕСКИЕ НАВЫКИ И ПРОФЕССИОНАЛЬНАЯ КОМПЕТЕНЦИЯ": ['Академические навыки и профессиональная компетенция', 'Навыки'],
    "ПРИКЛАДНАЯ МАТЕМАТИКА": ['Прикладная математика', 'Матем.'], "ИНФОРМАЦИОННО-КОММУНИКАЦИОННЫЕ ТЕХНОЛОГИИ В ЭКОНОМИКЕ": ['Информационно-коммуникационные технологии в экономике', 'ИКТ'],
    "Информационно-коммуникационные технологии в экономике": ['Информационно-коммуникационные технологии в экономике', 'ИКТ'], "ИСТОРИЯ ЭКОНОМИЧЕСКИХ УЧЕНИЙ": ['История экономических учений', 'Учения'],
    "Архитектура: карандаш, цвет и скульптура.": ['Архитектурный карандаш, цвет и скульптура', 'Каранд.'], "Архитектурный карандаш, цвет и скульптура": ['Архитектурный карандаш, цвет и скульптура', 'Каранд.'],
    "Основы архитектурного проектирования": ['Основы архитектурного проектирования', 'Проект'], "ФИЗИКА": ['Физика', 'Физика'], "Физика": ['Физика', 'Физика'], "АКАДЕМИЧЕСКОЕ ПИСЬМО": ['Академическое письмо', 'Письмо'],
    "ПРОГРАММИРОВАНИЕ": ['Программирование', 'Програм.'], "Программирование": ['Программирование', 'Програм.'], "ИСЧИСЛЕНИЕ": ['Исчисление', 'Исчисл.'], "Исчисление": ['Исчисление', 'Исчисл.'],
    "Конституционное право": ['Конституционное право', 'Констит.'], "Теория государства и права": ['Теория государства и права', 'Теория'], "Введение в гражданское право": ['Введение в гражданское право', 'Гражд.'],
    "Нормы международного права": ['Нормы международного права', 'Междун.'], "Уголовное право": ['Уголовное право', 'Уголовн.'], "УЗБЕКСКИЙ ЯЗЫК": ['Узбекский язык', 'Узб. яз.'], "Русский язык": ['Русский язык', 'Рус. яз.']
  };
  // Guruh nomidagi yo‘nalish (raqamsiz qismi)
  const MAJORS = {
    "Boshlang'ich RUS O'ZBEK": 'Boshlang‘ich (rus, o‘zbek)', "Boshlang'ich T": 'Boshlang‘ich ta’lim', "ENGLISH LANGUAGE": 'English Language', "Suniy intellekt": 'Sun’iy intellekt',
    "XITOY TILI Rus": 'Xitoy tili (rus)', "XITOY TILI O'zbek": 'Xitoy tili (o‘zbek)', "ЮРИСПУДЕНЦИЯ": 'Юриспруденция', "YЮРИСПРУДЕНЦИЯ": 'Юриспруденция'
  };
  const TYPES = { SEMENAR: 'Seminar' };

  const quotes = (s) => s.replace(/([oOgG])['`ʻʼ‘’]/g, '$1‘').replace(/(\p{L})['`ʻʼ]/gu, '$1’');
  const tidy = (raw) => {
    const s = String(raw || '').trim().replace(/\s+/g, ' ').replace(/\.$/, '');
    const low = s === s.toUpperCase() ? s.toLowerCase() : s;
    return quotes(low.charAt(0).toUpperCase() + low.slice(1));
  };
  const shorten = (s) => { const w = s.replace(/[(),:]/g, '').split(' ')[0]; return w.length > 8 ? w.slice(0, 7) + '.' : w; };
  const subject = (raw) => (SUBJECTS[raw] || [tidy(raw)])[0];
  const short = (raw) => (SUBJECTS[raw] ? SUBJECTS[raw][1] : shorten(tidy(raw)) || '—');
  const major = (raw) => MAJORS[raw] || tidy(raw);
  const type = (raw) => TYPES[raw] || tidy(raw);
  return { SUBJECTS, subject, short, major, type };
})();
